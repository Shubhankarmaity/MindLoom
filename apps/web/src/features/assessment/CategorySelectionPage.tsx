import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { assessmentService } from './assessmentService';
import { patientService } from '../patient/patientService';
import { ConsentModal } from '../../components/common/ConsentModal';
import { Navbar } from '../../components/common/Navbar';
import { BubbleBackground } from '../../components/common/BubbleBackground';
import type { IPsychologyCategory, IQuestionnaire } from '@mindloom/shared-types';

export const CategorySelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<IPsychologyCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<IPsychologyCategory | null>(null);
  const [questionnaires, setQuestionnaires] = useState<IQuestionnaire[]>([]);
  const [demoQuestionnaireId, setDemoQuestionnaireId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [resumeModal, setResumeModal] = useState<{ sessionId: string; title: string } | null>(null);

  useEffect(() => {
    const activeId = localStorage.getItem('mindloom_active_session_id');
    const activeTitle = localStorage.getItem('mindloom_active_session_title') || 'Assessment';
    if (activeId) {
      setResumeModal({ sessionId: activeId, title: activeTitle });
    }
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        const cats = await assessmentService.getCategories();
        setCategories(cats);
      } catch {
        toast.error('Failed to load assessment categories.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectCategory = async (category: IPsychologyCategory) => {
    if (selectedCategory?.id === category.id) {
      setSelectedCategory(null);
      setQuestionnaires([]);
      return;
    }

    setSelectedCategory(category);
    try {
      const profile = await patientService.getProfile();
      if (!profile.consentGiven) {
        setShowConsentModal(true);
        return;
      }

      const qList = await assessmentService.getQuestionnaires(category.id);
      const demoQ = qList.find(
        (q) => q.abbreviation === 'SMHA-DEMO' || ('slug' in q && q.slug === 'smha-demographics'),
      );

      if (demoQ) {
        setDemoQuestionnaireId(demoQ.id);
        const history = await assessmentService.getHistory(category.id);
        const demoCompleted = history.some(
          (h) =>
            h.questionnaire === 'SMHA-DEMO' ||
            h.questionnaire.includes('Demographic Information'),
        );

        if (!demoCompleted) {
          toast('Please complete your one-time Demographic Information first.');
          await handleStartQuestionnaire(demoQ.id);
          return;
        }

        setQuestionnaires(
          qList
            .filter((q) => q.id !== demoQ.id)
            .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true })),
        );
      } else {
        setDemoQuestionnaireId(null);
        setQuestionnaires(qList);
      }
    } catch {
      toast.error('Failed to load questionnaire details.');
    }
  };

  const handleStartQuestionnaire = async (questionnaireId: string) => {
    setIsStarting(true);
    try {
      const sessionData = await assessmentService.startSession(questionnaireId);
      toast.success('Assessment session started!');
      navigate(`/assessment/session/${sessionData.session.id}`);
    } catch {
      toast.error('Failed to start session.');
    } finally {
      setIsStarting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column' }}>
        <Navbar />

      {/* Resume or Retry Assessment Modal */}
      {resumeModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass-glow"
            style={{ maxWidth: '440px', width: '100%', padding: '28px', textAlign: 'center' }}
          >
            <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px', display: 'inline-flex' }}>
              In-Progress Assessment
            </span>
            <h2 style={{ margin: '6px 0 8px 0', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Resume Your Assessment?
            </h2>
            <p style={{ margin: '0 0 22px 0', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              You left <strong>{resumeModal.title}</strong> unfinished. Your previous answers are saved—would you like to resume or start fresh?
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const id = resumeModal.sessionId;
                  setResumeModal(null);
                  navigate(`/assessment/session/${id}`);
                }}
                className="btn-primary"
                style={{ height: '42px', padding: '0 20px' }}
              >
                Resume Assessment →
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('mindloom_active_session_id');
                  localStorage.removeItem('mindloom_active_session_title');
                  setResumeModal(null);
                }}
                className="btn-secondary"
                style={{ height: '42px', padding: '0 18px' }}
              >
                Retry Again
              </button>
            </div>
          </motion.div>
        </div>
      )}
        <main style={{ flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ width: '100%', height: '120px', backgroundColor: 'var(--bg-card)', borderRadius: '18px', marginBottom: '24px', animation: 'pulse 1.5s infinite' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
            <div style={{ height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
            <div style={{ height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <BubbleBackground />
      <ConsentModal
        isOpen={showConsentModal}
        onConsentSuccess={() => {
          setShowConsentModal(false);
          if (selectedCategory) handleSelectCategory(selectedCategory);
        }}
      />

      <Navbar />

      {/* Resume or Retry Assessment Modal */}
      {resumeModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass-glow"
            style={{ maxWidth: '440px', width: '100%', padding: '28px', textAlign: 'center' }}
          >
            <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px', display: 'inline-flex' }}>
              In-Progress Assessment
            </span>
            <h2 style={{ margin: '6px 0 8px 0', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Resume Your Assessment?
            </h2>
            <p style={{ margin: '0 0 22px 0', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              You left <strong>{resumeModal.title}</strong> unfinished. Your previous answers are saved—would you like to resume or start fresh?
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const id = resumeModal.sessionId;
                  setResumeModal(null);
                  navigate(`/assessment/session/${id}`);
                }}
                className="btn-primary"
                style={{ height: '42px', padding: '0 20px' }}
              >
                Resume Assessment →
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('mindloom_active_session_id');
                  localStorage.removeItem('mindloom_active_session_title');
                  setResumeModal(null);
                }}
                className="btn-secondary"
                style={{ height: '42px', padding: '0 18px' }}
              >
                Retry Again
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <main style={{ flex: 1, maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '40px 24px 80px 24px', position: 'relative', zIndex: 1 }}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Header */}
          <motion.div variants={itemVariants} style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
            <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px' }}>
              Standardized Clinical Instruments
            </span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', margin: '8px 0 12px 0', letterSpacing: '-0.02em' }}>
              Psychological Screening Center
            </h1>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Select a psychological screening category below to begin or continue your assessment.
            </p>
          </motion.div>

          {/* Interactive Flip Cards Grid */}
          {categories.length === 0 ? (
            <div className="card-minimal" style={{ textAlign: 'center', padding: '40px 24px' }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-main)' }}>No Assessment Categories Loaded</h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Make sure the backend server (<code>npm run dev:backend</code>) and MongoDB are running, and that you are logged in.
              </p>
              <button onClick={() => window.location.reload()} className="btn-primary" style={{ height: '38px', padding: '0 18px' }}>
                Retry
              </button>
            </div>
          ) : (
            <motion.div variants={itemVariants} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
              {categories.map((cat) => {
                const isSelected = selectedCategory?.id === cat.id;
                const isStudentMh = cat.slug === 'student-mental-health';
                return (
                  <motion.div
                    key={cat.id}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleSelectCategory(cat)}
                    className={isStudentMh ? 'card-glass-glow' : 'card-minimal card-glow-hover'}
                    style={{
                      cursor: 'pointer',
                      padding: '22px',
                      borderRadius: '16px',
                      border: isSelected
                        ? '1.5px solid #6366f1'
                        : isStudentMh
                          ? '1px solid rgba(168, 85, 247, 0.45)'
                          : '1px solid var(--border-color)',
                      background: isSelected
                        ? 'rgba(99, 102, 241, 0.14)'
                        : isStudentMh
                          ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(168, 85, 247, 0.10))'
                          : 'var(--bg-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '14px',
                      transition: 'border-color 0.2s ease, background 0.2s ease',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ fontSize: '1.5rem' }}>{isStudentMh ? '🎓' : '🧠'}</span>
                        <span className="badge-minimal badge-indigo" style={{ fontSize: '0.72rem' }}>
                          {isSelected ? 'Expanded' : isStudentMh ? 'Featured • 6 Sections' : 'Screening'}
                        </span>
                      </div>
                      <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {cat.name}
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {cat.description}
                      </p>
                    </div>
                    <div style={{ fontSize: '0.825rem', fontWeight: 600, color: '#818cf8' }}>
                      {isSelected ? 'Click to Hide Sections ↑' : 'Click to View Sections ↓'}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {/* Selected Category Questionnaires */}
          <AnimatePresence mode="wait">
            {selectedCategory && questionnaires.length > 0 && (
              <motion.div
                key={selectedCategory.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="card-glass-glow"
                style={{ border: '1px solid rgba(99, 102, 241, 0.45)', padding: '28px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                  <div>
                    <span className="badge-minimal badge-indigo" style={{ marginBottom: '6px', display: 'inline-flex', fontSize: '0.75rem' }}>
                      Select a Section to Begin
                    </span>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                      {selectedCategory.name} — Assessment Sections
                    </h2>
                  </div>
                  {demoQuestionnaireId && (
                    <button
                      onClick={() => handleStartQuestionnaire(demoQuestionnaireId)}
                      disabled={isStarting}
                      className="btn-secondary"
                      style={{ height: '38px', padding: '0 16px', fontSize: '0.825rem' }}
                    >
                      ↻ Reset / Update Demographics
                    </button>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
                  {questionnaires.map((q, idx) => (
                    <motion.div
                      key={q.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => !isStarting && handleStartQuestionnaire(q.id)}
                      className="card-glow-hover"
                      style={{
                        cursor: isStarting ? 'wait' : 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '14px',
                        padding: '18px 20px',
                        borderRadius: '14px',
                        backgroundColor: 'var(--bg-subcard)',
                        border: '1px solid var(--border-color)',
                        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
                          <span className="badge-minimal badge-indigo" style={{ fontSize: '0.72rem' }}>
                            {q.abbreviation || (q as any).code || 'CLINICAL'}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {q.totalQuestions} Qs • ~{q.estimatedMinutes || 3} min
                          </span>
                        </div>
                        <h4 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 6px 0' }}>{q.title}</h4>
                        {q.description && (
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
                            {q.description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleStartQuestionnaire(q.id)}
                        disabled={isStarting}
                        className="btn-primary"
                        style={{ height: '38px', padding: '0 18px', width: '100%' }}
                      >
                        {isStarting ? 'Starting...' : 'Start Section →'}
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      </main>
    </div>
  );
};
