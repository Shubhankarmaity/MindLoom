import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { aiService } from './aiService';
import { Navbar } from '../../components/common/Navbar';
import { BubbleBackground } from '../../components/common/BubbleBackground';
import type { IAIConversation } from '@mindloom/shared-types';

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

    setMessages((prev) => [...prev, { role: 'user', content: userText }]);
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
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, maxWidth: '1000px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ width: '100%', height: '400px', backgroundColor: 'var(--bg-card)', borderRadius: '18px', animation: 'pulse 1.5s infinite' }} />
        </main>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <BubbleBackground />
      <Navbar />

      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '24px', display: 'flex', gap: '24px', flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
        
        {/* Chat Window Column */}
        <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', minHeight: '550px' }}>
          
          {/* Chat Header */}
          <div className="card-minimal" style={{ padding: '16px 24px', borderRadius: '16px 16px 0 0', borderBottom: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
                Ψ
              </div>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>AI Therapeutic Assistant</h2>
                <span style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} /> Real-time SSE Stream Active
                </span>
              </div>
            </div>
          </div>

          {/* Messages Container */}
          <div
            className="card-minimal"
            style={{
              flex: 1,
              borderRadius: 0,
              overflowY: 'auto',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Crisis Alert Banner if triggered */}
            {riskAlert && (
              <div className="badge-danger" style={{ padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <strong style={{ fontSize: '0.9rem' }}>⚠️ 988 Crisis Safety Protocol Activated</strong>
                <span>{riskAlert.message || 'If you are in distress, please call or text 988 immediately.'}</span>
              </div>
            )}

            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{
                    display: 'flex',
                    justifyContent: isUser ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '80%',
                      padding: '14px 18px',
                      borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      backgroundColor: isUser ? '#6366f1' : 'var(--bg-subcard)',
                      color: isUser ? '#ffffff' : 'var(--text-main)',
                      border: isUser ? 'none' : '1px solid var(--border-color)',
                      fontSize: '0.925rem',
                      lineHeight: 1.5,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {msg.content || (isStreaming && idx === messages.length - 1 ? 'Typing response...' : '')}
                  </div>
                </motion.div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="card-minimal"
            style={{ padding: '16px 20px', borderRadius: '0 0 16px 16px', borderTop: 'none', display: 'flex', gap: '12px' }}
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Describe how you are feeling or share your symptoms..."
              disabled={isStreaming}
              className="input-minimal"
              style={{ flex: 1 }}
            />
            <button
              type="submit"
              disabled={isStreaming || !inputMessage.trim()}
              className="btn-primary"
              style={{ height: '44px', padding: '0 20px' }}
            >
              {isStreaming ? 'Sending...' : 'Send'}
            </button>
          </form>

        </div>

        {/* Sidebar Column: Symptoms & Recommendations */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="card-minimal">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 12px 0' }}>
              Extracted Symptoms
            </h3>
            {symptoms.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Symptoms will be automatically identified as you chat.
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {symptoms.map((s, i) => (
                  <span key={i} className="badge-minimal badge-indigo">
                    {s.symptom} ({Math.round(s.confidence * 100)}%)
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="card-minimal">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 12px 0' }}>
              Recommended Assessments
            </h3>
            {recommendations.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Screening recommendations will appear based on symptom analysis.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {recommendations.map((rec, i) => (
                  <div key={i} style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-subcard)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)' }}>{rec.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rec.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
};
