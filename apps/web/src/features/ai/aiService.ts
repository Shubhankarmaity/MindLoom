import { api } from '../../services/api';
import type { IApiResponse, IAIConversation } from '@psychoai/shared-types';

export interface StreamEvent {
  type: 'token' | 'complete' | 'error';
  content?: string;
  extractedSymptoms?: Array<{ symptom: string; confidence: number }>;
  recommendedQuestionnaires?: Array<{ name: string; slug: string; reason: string }>;
  riskAlert?: {
    severity: string;
    type: string;
    message: string;
    helplines?: Array<{ name: string; number?: string; text?: string }>;
  };
  phase?: string;
}

export const aiService = {
  async startConversation(sessionType = 'initial-interview'): Promise<IAIConversation> {
    const { data } = await api.post<IApiResponse<{ conversation: IAIConversation }>>('/ai/conversations', {
      sessionType,
    });
    return data.data.conversation;
  },

  async getConversation(conversationId: string): Promise<IAIConversation> {
    const { data } = await api.get<IApiResponse<{ conversation: IAIConversation }>>(
      `/ai/conversations/${conversationId}`,
    );
    return data.data.conversation;
  },

  async getHistory(): Promise<IAIConversation[]> {
    const { data } = await api.get<IApiResponse<{ conversations: IAIConversation[] }>>('/ai/conversations');
    return data.data.conversations;
  },

  /**
   * Stream message response from SSE endpoint.
   */
  async streamMessage(
    conversationId: string,
    content: string,
    onToken: (token: string) => void,
    onComplete: (metadata: any) => void,
    onError: (err: any) => void,
  ) {
    const token = localStorage.getItem('accessToken');
    const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

    try {
      const response = await fetch(`${API_URL}/ai/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Streaming connection failed.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const dataStr = trimmed.replace('data: ', '');
            if (dataStr === '[DONE]') {
              break;
            }

            try {
              const event: StreamEvent = JSON.parse(dataStr);
              if (event.type === 'token' && event.content) {
                onToken(event.content);
              } else if (event.type === 'complete') {
                onComplete(event);
              }
            } catch {
              // ignore json parse error on partial frame
            }
          }
        }
      }
    } catch (err) {
      onError(err);
    }
  },
};
