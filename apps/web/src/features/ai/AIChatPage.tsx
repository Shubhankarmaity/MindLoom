import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { aiService } from './aiService';
import type { IAIConversation } from '@psychoai/shared-types';

export const AIChatPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();

  const [conversation, setConversation] = useState<IAIConversation | null>(null);
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [riskAlert, setRiskAlert] = useState<any>(null);
  const [symptoms, setSymptoms] = useState<Array<{ symptom: string; confidence: number }>>([]);
  const [recommendations, setRecommendations] = useState<Array<{ name: string; slug: string; reason: string }>>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    async function initChat() {
      try {
        if (conversationId) {
          const conv = await aiService.getConversation(conversationId);
          setConversation(conv);
          setMessages(conv.messages);
          setSymptoms(conv.extractedSymptoms || []);
          setRecommendations(conv.recommendedQuestionnaires || []);
        } else {
          const newConv = await aiService.startConversation('initial-interview');
          setConversation(newConv);
          setMessages(newConv.messages);
          navigate(`/ai/chat/${newConv.id}`, { replace: true });
        }
      } catch {
        toast.error('Failed to initialize AI Chat session.');
      } finally {
        setIsLoading(false);
      }
    }
    initChat();
  }, [conversationId, navigate]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !conversation || isStreaming) return;

    const userText = inputMessage.trim();
    setInputMessage('');

    // Append user message immediately
    setMessages((prev) => [...prev, { role: 'user', content: userText }]);

    // Append assistant placeholder
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);
    setIsStreaming(true);

    await aiService.streamMessage(
      conversation.id,
      userText,
      (token) => {
        setMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          if (lastIndex >= 0 && updated[lastIndex]?.role === 'assistant') {
            updated[lastIndex] = {
              role: 'assistant',
              content: updated[lastIndex].content + token,
            };
          }
          return updated;
        });
      },
      (meta) => {
        setIsStreaming(false);
        if (meta.riskAlert) {
          setRiskAlert(meta.riskAlert);
        }
        if (meta.extractedSymptoms) {
          setSymptoms(meta.extractedSymptoms);
        }
        if (meta.recommendedQuestionnaires) {
          setRecommendations(meta.recommendedQuestionnaires);
        }
      },
      () => {
        setIsStreaming(false);
        toast.error('Connection interrupted.');
      },
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Connecting to AI Assistant...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col justify-between">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="text-sm font-medium text-surface-600 hover:text-primary-600">
            ← Back to Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
            <h1 className="text-base font-bold text-surface-800">AI Psychological Interview</h1>
          </div>

          <Link to="/ai/history" className="text-sm font-medium text-primary-600 hover:underline">
            Past Chats
          </Link>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto w-full flex-1 flex flex-col p-4 space-y-6 overflow-y-auto">
        {/* Risk / Crisis Banner if triggered */}
        {riskAlert && (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6 text-red-900 space-y-3 animate-fade-in">
            <div className="flex items-center gap-2 font-bold text-base text-red-700">
              <span>🆘</span> Crisis Support Notice
            </div>
            <p className="text-xs leading-relaxed text-red-800">{riskAlert.message}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="tel:988"
                className="btn-danger btn-sm text-xs font-bold inline-flex items-center gap-1"
              >
                📞 Call 988 Crisis Lifeline
              </a>
              <span className="text-xs text-red-600 font-medium self-center">
                Text HOME to 741741 (Free 24/7 Support)
              </span>
            </div>
          </div>
        )}

        {/* Extracted Symptoms Drawer Header */}
        {symptoms.length > 0 && (
          <div className="bg-white rounded-xl p-3 border border-surface-200 flex items-center gap-3 flex-wrap text-xs">
            <span className="font-semibold text-surface-500">Identified Symptoms:</span>
            {symptoms.map((s, idx) => (
              <span key={idx} className="badge badge-primary uppercase tracking-wider text-[10px]">
                {s.symptom}
              </span>
            ))}
          </div>
        )}

        {/* Chat Message History */}
        <div className="flex-1 space-y-4 py-4">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={index}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-accent-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    AI
                  </div>
                )}

                <div
                  className={`max-w-lg p-4 rounded-2xl text-sm leading-relaxed ${
                    isUser
                      ? 'bg-primary-600 text-white rounded-br-none shadow-sm'
                      : 'bg-white text-surface-800 rounded-bl-none border border-surface-200 shadow-xs'
                  }`}
                >
                  {msg.content ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <span className="flex items-center gap-1 text-surface-400">
                      <span className="w-1.5 h-1.5 bg-surface-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-surface-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-surface-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </span>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-surface-200 text-surface-700 flex items-center justify-center font-bold text-xs shrink-0">
                    You
                  </div>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Recommended Questionnaires Embedded Cards */}
        {recommendations.length > 0 && (
          <div className="bg-primary-50 border border-primary-200 rounded-2xl p-5 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-primary-800">
              Recommended Standardized Assessments
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl border border-primary-100 flex justify-between items-center shadow-xs">
                  <div>
                    <h5 className="font-bold text-sm text-surface-800">{rec.name}</h5>
                    <p className="text-xs text-surface-500">{rec.reason}</p>
                  </div>
                  <Link to="/assessment/categories" className="btn-primary btn-sm whitespace-nowrap">
                    Take Scale
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Message Input Footer */}
      <footer className="bg-white border-t border-surface-200 p-4 sticky bottom-0 z-30">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            placeholder="Type how you are feeling..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isStreaming}
            className="input flex-1"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isStreaming}
            className="btn-primary px-6"
          >
            {isStreaming ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </footer>
    </div>
  );
};
