import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { aiService } from './aiService';
import type { IAIConversation } from '@psychoai/shared-types';

export const AIConversationHistoryPage: React.FC = () => {
  const [conversations, setConversations] = useState<IAIConversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const history = await aiService.getHistory();
        setConversations(history);
      } catch {
        toast.error('Failed to load chat history.');
      } finally {
        setIsLoading(false);
      }
    }
    loadHistory();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading chat history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="text-sm font-medium text-surface-600 hover:text-primary-600">
            ← Back to Dashboard
          </Link>
          <h1 className="text-lg font-bold text-surface-800">AI Conversation History</h1>
          <Link to="/ai/chat" className="btn-primary btn-sm">
            + New AI Interview
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
        {conversations.length ? (
          <div className="space-y-4">
            {conversations.map((conv) => (
              <div key={conv.id} className="card hover:shadow-md transition-shadow p-6 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-base text-surface-800 capitalize">
                      {conv.sessionType.replace('-', ' ')} Session
                    </h3>
                    <p className="text-xs text-surface-400 mt-0.5">
                      Started on {new Date(conv.startedAt).toLocaleDateString()} at {new Date(conv.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <Link to={`/ai/chat/${conv.id}`} className="btn-secondary btn-sm">
                    Open Transcript
                  </Link>
                </div>

                {conv.extractedSymptoms && conv.extractedSymptoms.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <span className="text-xs text-surface-500 font-medium">Symptoms:</span>
                    {conv.extractedSymptoms.map((s: any, idx: number) => (
                      <span key={idx} className="badge badge-primary text-[10px] uppercase tracking-wider">
                        {s.symptom}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-surface-200 space-y-4">
            <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto text-xl">
              💬
            </div>
            <h2 className="text-lg font-bold text-surface-800">No Chat History</h2>
            <p className="text-xs text-surface-500 max-w-sm mx-auto">
              You haven't started an AI interview session yet. Talk to the AI assistant to explore your symptoms in conversation.
            </p>
            <Link to="/ai/chat" className="btn-primary inline-block">
              Start AI Chat
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};
