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
          <div className="card-glass" style={{ padding: '16px 24px', borderRadius: '20px 20px 0 0', borderBottom: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <motion.div
                whileHover={{ scale: 1.08, rotate: 5 }}
                style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '1.2rem', boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)' }}
              >
                Ψ
              </motion.div>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>AI Therapeutic Assistant</h2>
                <span style={{ fontSize: '0.775rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="pulse-online" style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} /> Real-time SSE Stream Active
                </span>
              </div>
            </div>
            <span className="badge-minimal badge-indigo">DSM-5 Conversational Protocol</span>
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
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="badge-danger"
                style={{ padding: '14px 18px', borderRadius: '14px', fontSize: '0.875rem', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}
              >
                <strong style={{ fontSize: '0.95rem' }}>🚨 988 Crisis Safety Protocol Activated</strong>
                <span>{riskAlert.message || 'If you are experiencing severe distress or self-harm thoughts, please call or text 988 immediately.'}</span>
              </motion.div>
            )}

            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    display: 'flex',
                    justifyContent: isUser ? 'flex-end' : 'flex-start',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '82%',
                      padding: '14px 20px',
                      borderRadius: isUser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                      background: isUser ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'var(--bg-subcard)',
                      color: isUser ? '#ffffff' : 'var(--text-main)',
                      border: isUser ? 'none' : '1px solid var(--border-color)',
                      boxShadow: isUser ? '0 4px 16px rgba(99, 102, 241, 0.3)' : '0 2px 10px rgba(0,0,0,0.06)',
                      fontSize: '0.925rem',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-wrap',
                      position: 'relative',
                    }}
                  >
                    {msg.content || (isStreaming && idx === messages.length - 1 ? '🧠 Analyzing symptoms and formulating clinical guidance...' : '')}
                    {!isUser && msg.content && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          toast.success('Response copied to clipboard!');
                        }}
                        title="Copy Response"
                        style={{
                          marginTop: '8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.725rem',
                          color: 'var(--text-muted)',
                          background: 'rgba(125,125,125,0.1)',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '3px 8px',
                          cursor: 'pointer',
                        }}
                      >
                        📋 Copy Text
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Floating Chips */}
          <div style={{ padding: '8px 20px', backgroundColor: 'var(--bg-card)', display: 'flex', gap: '8px', overflowX: 'auto', borderTop: '1px solid var(--border-color)' }}>
            {['I feel anxious today', 'Trouble sleeping at night', 'Overwhelmed with work stress'].map((promptText, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setInputMessage(promptText)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '16px',
                  backgroundColor: 'var(--bg-subcard)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                💡 {promptText}
              </motion.button>
            ))}
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="card-minimal"
            style={{ padding: '16px 20px', borderRadius: '0 0 20px 20px', borderTop: 'none', display: 'flex', gap: '12px' }}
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
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              type="submit"
              disabled={isStreaming || !inputMessage.trim()}
              className="btn-primary"
              style={{ height: '46px', padding: '0 24px', fontWeight: 600 }}
            >
              {isStreaming ? 'Thinking...' : 'Send →'}
            </motion.button>
          </form>

        </div>

        {/* Sidebar Column: Symptoms & Recommendations */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="card-minimal card-glow-hover">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 12px 0' }}>
              Extracted Symptoms
            </h3>
            {symptoms.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Symptoms will be automatically identified in real-time as you chat.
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

          <div className="card-minimal card-glow-hover">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 12px 0' }}>
              Recommended Assessments
            </h3>
            {recommendations.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Screening recommendations will appear based on symptom extraction.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {recommendations.map((rec, i) => (
                  <div key={i} style={{ padding: '12px 14px', borderRadius: '12px', backgroundColor: 'var(--bg-subcard)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>{rec.name}</div>
                    <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '2px' }}>{rec.reason}</div>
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
