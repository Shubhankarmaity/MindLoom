import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { assessmentService, StartSessionResponse } from './assessmentService';
import { Navbar } from '../../components/common/Navbar';
import { BubbleBackground } from '../../components/common/BubbleBackground';

export const QuestionnaireSessionPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [sessionData, setSessionData] = useState<StartSessionResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [direction, setDirection] = useState<number>(1);

  useEffect(() => {
    async function loadSession() {
      if (!sessionId) return;
      try {
        const data = await assessmentService.getSession(sessionId);
        setSessionData(data);
        if (data.session.status === 'completed') {
          localStorage.removeItem('mindloom_active_session_id');
          localStorage.removeItem('mindloom_active_session_title');
          navigate(`/assessment/results/${sessionId}`);
          return;
        }
        localStorage.setItem('mindloom_active_session_id', data.session.id);
        localStorage.setItem('mindloom_active_session_title', data.questionnaire.title || 'Assessment');
        if (data.savedAnswers && Object.keys(data.savedAnswers).length > 0) {
          setAnswers(data.savedAnswers);
          const firstUnanswered = data.questions.findIndex((q) => data.savedAnswers![q.id] === undefined);
          if (firstUnanswered >= 0) {
            setCurrentIndex(firstUnanswered);
          }
        }
      } catch {
        toast.error('Failed to load session.');
        navigate('/assessment/categories');
      } finally {
        setIsLoading(false);
      }
    }
    loadSession();
  }, [sessionId, navigate]);

  const currentQuestion = sessionData?.questions[currentIndex];

  const handleSelectOption = useCallback(async (optionIndex: number) => {
    if (!currentQuestion || isSubmitting || !sessionData || !sessionId) return;

    const updatedAnswers = { ...answers, [currentQuestion.id]: optionIndex };
    setAnswers(updatedAnswers);

    const isLast = currentIndex === sessionData.questions.length - 1;

    // Persist individual answer right away so progress is saved
    if (!isLast) {
      assessmentService
        .submitAnswers(sessionId, [{ questionId: currentQuestion.id, selectedOptionIndex: optionIndex }], false)
        .catch(() => {
          // Will be retried on final submission
        });

      setTimeout(() => {
        setDirection(1);
        setCurrentIndex((prev) => Math.min(sessionData.questions.length - 1, prev + 1));
      }, 200);
    } else {
      await handleSubmitAll(updatedAnswers);
    }
  }, [currentQuestion, isSubmitting, sessionData, sessionId, answers, currentIndex]);

  const handleSubmitAll = async (finalAnswersMap: Record<string, number>) => {
    if (!sessionId) return;
    setIsSubmitting(true);
    try {
      const payloadAnswers = Object.entries(finalAnswersMap).map(([qId, optIdx]) => ({
        questionId: qId,
        selectedOptionIndex: optIdx,
      }));

      await assessmentService.submitAnswers(sessionId, payloadAnswers, true);
      localStorage.removeItem('mindloom_active_session_id');
      localStorage.removeItem('mindloom_active_session_title');
      const isDemo =
        sessionData?.questionnaire.abbreviation === 'SMHA-DEMO' ||
        sessionData?.questionnaire.title?.includes('Demographic Information');

      if (isDemo) {
        toast.success('Demographic information saved! Now choose an assessment section.');
        navigate('/assessment/categories');
      } else {
        toast.success('Assessment completed!');
        navigate(`/assessment/results/${sessionId}`);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to submit assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Keyboard Navigation Hook
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (isSubmitting || !currentQuestion) return;

      if (/^[1-9]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (currentQuestion.options && currentQuestion.options[idx]) {
          handleSelectOption(idx);
        }
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setDirection(-1);
        setCurrentIndex((prev) => prev - 1);
      } else if (e.key === 'ArrowRight' && sessionData && currentIndex < sessionData.questions.length - 1) {
        if (answers[currentQuestion.id] !== undefined) {
          setDirection(1);
          setCurrentIndex((prev) => prev + 1);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, currentQuestion, currentIndex, sessionData, answers, handleSelectOption]);

  if (isLoading || !sessionData) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, maxWidth: '720px', width: '100%', margin: '0 auto', padding: '40px 24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="card-minimal" style={{ textAlign: 'center', padding: '40px', width: '100%' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px auto', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>Loading clinical questionnaire session...</p>
          </div>
        </main>
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + 1) / sessionData.questions.length) * 100);
  const isCurrentAnswered = currentQuestion ? answers[currentQuestion.id] !== undefined : false;

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 40 : -40,
      opacity: 0,
    }),
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <BubbleBackground />
      <Navbar />

      <main style={{ flex: 1, maxWidth: '800px', width: '100%', margin: '0 auto', padding: '36px 24px 60px 24px', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px' }}>
        
        {/* Session Progress Header */}
        <div className="card-minimal" style={{ padding: '20px 24px', borderRadius: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span className="badge-minimal badge-indigo">
              {sessionData.questionnaire.abbreviation || sessionData.questionnaire.title}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge-minimal" style={{ backgroundColor: 'var(--bg-subcard)', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                ⌨️ Press 1-{Math.min(9, currentQuestion?.options?.length || 4)} or Arrows
              </span>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {currentIndex + 1} / {sessionData.questions.length}
              </span>
            </div>
          </div>

          {/* Animated Progress Bar */}
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-subcard)', borderRadius: '4px', overflow: 'hidden' }}>
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={{ height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius: '4px' }}
            />
          </div>
        </div>

        {/* Question Card with Directional Animation */}
        <AnimatePresence mode="wait" custom={direction}>
          {currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="card-glass-glow"
              style={{ padding: '36px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              {sessionData.questionnaire.instructions && currentIndex === 0 && (
                <div style={{ padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(99, 102, 241, 0.12)', border: '1px solid rgba(99, 102, 241, 0.25)', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  💡 <strong>Instructions:</strong> {sessionData.questionnaire.instructions}
                </div>
              )}

              <div>
                {currentQuestion.helpText && (
                  <span className="badge-minimal badge-indigo" style={{ marginBottom: '10px', display: 'inline-flex', fontSize: '0.75rem' }}>
                    {currentQuestion.helpText}
                  </span>
                )}
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0', lineHeight: 1.35, letterSpacing: '-0.015em' }}>
                  {currentQuestion.text}
                </h2>
              </div>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {currentQuestion.options.map((opt: any, idx: number) => {
                  const isSelected = answers[currentQuestion.id] === idx;
                  return (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.015, x: 4 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => handleSelectOption(idx)}
                      disabled={isSubmitting}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '16px 20px',
                        borderRadius: '14px',
                        backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-subcard)',
                        border: isSelected ? '1px solid #6366f1' : '1px solid var(--border-color)',
                        boxShadow: isSelected ? '0 0 16px rgba(99, 102, 241, 0.3)' : 'none',
                        color: 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '26px', height: '26px', borderRadius: '8px', backgroundColor: isSelected ? '#6366f1' : 'rgba(125, 125, 125, 0.15)', color: isSelected ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                          {idx + 1}
                        </span>
                        <span style={{ fontSize: '0.95rem', fontWeight: isSelected ? 600 : 400 }}>{opt.label}</span>
                      </div>
                      <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: isSelected ? '2px solid #6366f1' : '2px solid var(--border-color)', backgroundColor: isSelected ? '#6366f1' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.75rem' }}>
                        {isSelected && '✓'}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
          <button
            onClick={() => {
              setDirection(-1);
              setCurrentIndex((prev) => Math.max(0, prev - 1));
            }}
            disabled={currentIndex === 0 || isSubmitting}
            className="btn-secondary"
            style={{ height: '40px', padding: '0 16px', fontSize: '0.85rem' }}
          >
            ← Previous
          </button>

          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {progressPct}% Completed
          </span>

          {currentIndex < sessionData.questions.length - 1 ? (
            <button
              onClick={() => {
                setDirection(1);
                setCurrentIndex((prev) => prev + 1);
              }}
              disabled={!isCurrentAnswered || isSubmitting}
              className="btn-primary"
              style={{ height: '40px', padding: '0 18px', fontSize: '0.85rem' }}
            >
              Next →
            </button>
          ) : (
            <button
              onClick={() => handleSubmitAll(answers)}
              disabled={isSubmitting || !isCurrentAnswered}
              className="btn-primary"
              style={{ height: '40px', padding: '0 20px', fontSize: '0.85rem', fontWeight: 600 }}
            >
              {isSubmitting ? 'Submitting...' : 'Complete & View Results ✓'}
            </button>
          )}
        </div>

      </main>
    </div>
  );
};

