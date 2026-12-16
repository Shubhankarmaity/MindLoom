import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from './components/common/Navbar';
import { BubbleBackground } from './components/common/BubbleBackground';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { PatientDashboardPage } from './features/patient/PatientDashboardPage';
import { ProfileManagementPage } from './features/patient/ProfileManagementPage';
import { CategorySelectionPage } from './features/assessment/CategorySelectionPage';
import { QuestionnaireSessionPage } from './features/assessment/QuestionnaireSessionPage';
import { AssessmentResultsPage } from './features/assessment/AssessmentResultsPage';
import { AssessmentHistoryPage } from './features/assessment/AssessmentHistoryPage';
import { AIChatPage } from './features/ai/AIChatPage';
import { AIConversationHistoryPage } from './features/ai/AIConversationHistoryPage';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { useAuthStore } from './stores/authStore';

function LandingPage() {
  const { isAuthenticated } = useAuthStore();
  const [activeDemoTab, setActiveDemoTab] = useState<'screening' | 'ai' | 'analytics'>('screening');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedMood, setSelectedMood] = useState<number | null>(0);
  const [trajectoryWeek, setTrajectoryWeek] = useState<number>(4);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  };

  const moods = [
    { emoji: '😔', label: 'Overwhelmed', rec: 'Recommended: PHQ-9 Depression & GAD-7 Anxiety Scale (3 mins)' },
    { emoji: '😐', label: 'Anxious', rec: 'Recommended: GAD-7 Generalized Anxiety Scale (2 mins)' },
    { emoji: '😴', label: 'Sleep Trouble', rec: 'Recommended: Insomnia Severity Index - ISI (2 mins)' },
    { emoji: '🙂', label: 'Balanced', rec: 'Recommended: Daily Mindfulness & Reflection Session' },
    { emoji: '🌟', label: 'Energized', rec: 'Recommended: Track Weekly Recovery Trajectory' },
  ];

  const trajectoryData = [
    { week: 1, label: 'Week 1', score: 18, severity: 'Moderately Severe', statusColor: '#ef4444', circleY: 20 },
    { week: 2, label: 'Week 2', score: 13, severity: 'Moderate Symptoms', statusColor: '#f59e0b', circleY: 48 },
    { week: 3, label: 'Week 3', score: 8, severity: 'Mild Symptoms', statusColor: '#3b82f6', circleY: 72 },
    { week: 4, label: 'Week 4', score: 4, severity: 'Minimal / Remission (↓ 78% Reduction)', statusColor: '#10b981', circleY: 92 },
  ];

  const features = [
    {
      title: 'Validated Screening Scales',
      description: 'Standardized clinical assessments including PHQ-9, GAD-7, PSS-10, and ISI for clinical-grade self-evaluation.',
      tag: 'Clinical Science',
    },
    {
      title: 'AI Therapeutic Interview',
      description: 'Real-time conversational symptom extraction and guidance powered by microservices with SSE streaming.',
      tag: 'AI Intelligence',
    },
    {
      title: 'Privacy & Crisis Safeguards',
      description: 'Granular consent control, encryption, and immediate 988 Crisis Lifeline alert triggering.',
      tag: 'Safety Protocol',
    },
  ];

  const trustBadges = [
    { icon: '📋', title: 'DSM-5 Clinical Standards', desc: 'Peer-reviewed PHQ-9, GAD-7, PSS-10, & ISI measurement scales.' },
    { icon: '🔒', title: 'AES-256 Data Encryption', desc: 'Granular patient consent controls & complete data privacy.' },
    { icon: '🚨', title: '988 Emergency Safeguard', desc: 'Real-time distress detection with immediate crisis hotline referral.' },
    { icon: '🚫', title: 'Zero AI Training on Data', desc: 'Your private therapy logs are never used to train public LLM models.' },
  ];

  const metrics = [
    { label: 'Psychology Categories', value: '13+' },
    { label: 'Clinical Questionnaires', value: 'PHQ-9 / GAD-7' },
    { label: 'Real-time AI Microservices', value: '24/7' },
  ];

  const steps = [
    { step: '01', title: 'Take Quick Screening', desc: 'Complete validated 2-3 minute clinical assessments (PHQ-9 / GAD-7).' },
    { step: '02', title: 'AI Symptom Analysis', desc: 'Engage with our real-time AI assistant for conversational symptom extraction.' },
    { step: '03', title: 'Track Recovery Trajectory', desc: 'Monitor your score progression with time-series charts and export clinical PDF reports.' },
  ];

  const teamMembers = [
    {
      name: 'Shubhankar Maity',
      role: 'Lead AI Engineer & Product Architect',
      avatar: '👨‍💻',
      color: 'linear-gradient(135deg, #6366f1, #a855f7)',
      bio: 'Architected the real-time AI microservices, SSE streaming protocol, and Jetpack Compose mobile sync.',
    },
    {
      name: 'Soumyadip Pal',
      role: 'Senior Full-Stack & Database Lead',
      avatar: '⚡',
      color: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
      bio: 'Designed the Node.js Express architecture, MongoDB Atlas cloud cluster, and secure auth modules.',
    },
    {
      name: 'Sovan Roy',
      role: 'Senior UI/UX & Frontend Lead',
      avatar: '🎨',
      color: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      bio: 'Crafted the award-winning glassmorphic design system, Framer Motion transitions, and theme engine.',
    },
    {
      name: 'Pritam Koley',
      role: 'AI Clinical Data Scientist',
      avatar: '🧬',
      color: 'linear-gradient(135deg, #10b981, #3b82f6)',
      bio: 'Engineered natural language symptom extraction models and 988 emergency crisis detection rules.',
    },
    {
      name: 'Snata Bag',
      role: 'Clinical QA & Safety Lead',
      avatar: '🛡️',
      color: 'linear-gradient(135deg, #f59e0b, #ef4444)',
      bio: 'Validated PHQ-9/GAD-7 DSM-5 clinical compliance, HIPAA security standards, and safety safeguards.',
    },
  ];

  const faqs = [
    {
      q: 'Is my psychological data private and secure?',
      a: 'Yes. All data is encrypted in transit and at rest. We adhere to strict data security protocols, and you retain full granular consent control over your account settings.',
    },
    {
      q: 'What happens in a crisis or emergency situation?',
      a: 'MindLoom includes an automated crisis detection system. If severe distress or self-harm keywords are detected, the system immediately displays 988 Crisis Lifeline hotline contact details.',
    },
    {
      q: 'Are these questionnaires clinically validated?',
      a: 'Yes. MindLoom uses standardized, peer-reviewed instruments including the Patient Health Questionnaire (PHQ-9), Generalized Anxiety Disorder scale (GAD-7), Perceived Stress Scale (PSS-10), and Insomnia Severity Index (ISI).',
    },
    {
      q: 'Is MindLoom a replacement for a human doctor or therapist?',
      a: 'No. MindLoom is an AI-assisted self-reflection and screening platform designed to support personal wellness. It does not replace professional clinical evaluation or psychiatric care.',
    },
  ];

  const currentTrajectory = trajectoryData[trajectoryWeek - 1] ?? trajectoryData[3]!;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', position: 'relative', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
      <BubbleBackground />
      <Navbar />

      <main style={{ flex: 1, width: '100%', maxWidth: '1440px', margin: '0 auto', padding: '60px 24px 80px 24px', position: 'relative', zIndex: 1 }}>
        <div className="hero-glow" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '64px' }}
        >
          {/* Hero Section */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '920px', position: 'relative', zIndex: 2 }}>
            <motion.div variants={itemVariants}>
              <span className="badge-minimal badge-indigo" style={{ padding: '6px 16px', fontSize: '0.825rem', borderRadius: '20px', boxShadow: '0 0 20px rgba(99, 102, 241, 0.25)' }}>
                ✨ Evidence-Based AI Assessment &amp; Digital Therapy Platform
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              style={{
                fontSize: 'clamp(2.5rem, 5.5vw, 4.5rem)',
                fontWeight: 800,
                letterSpacing: '-0.035em',
                lineHeight: 1.1,
                marginTop: '24px',
                marginBottom: '20px',
                color: 'var(--text-main)',
              }}
            >
              Understand and Nurture Your{' '}
              <span style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Mental Health Trajectory
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              style={{
                fontSize: '1.125rem',
                color: 'var(--text-muted)',
                maxWidth: '680px',
                lineHeight: 1.6,
                marginBottom: '32px',
              }}
            >
              Private, evidence-based psychological self-assessment, structured daily exercises, and intelligent progress tracking grounded in clinical science.
            </motion.p>

            <motion.div variants={itemVariants} className="btn-group-responsive" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '40px' }}>
              {isAuthenticated ? (
                <Link to="/patient/dashboard" className="btn-primary" style={{ height: '50px', padding: '0 32px', fontSize: '1rem', borderRadius: '14px' }}>
                  Go to Patient Dashboard →
                </Link>
              ) : (
                <>
                  <Link to="/auth/register" className="btn-primary" style={{ height: '50px', padding: '0 32px', fontSize: '1rem', borderRadius: '14px' }}>
                    Get Started Free
                  </Link>
                  <Link to="/auth/login" className="btn-secondary" style={{ height: '50px', padding: '0 32px', fontSize: '1rem', borderRadius: '14px' }}>
                    Sign In
                  </Link>
                </>
              )}
            </motion.div>

            {/* Interactive "How are you feeling right now?" Check-in Widget */}
            <motion.div
              variants={itemVariants}
              className="card-glass"
              style={{
                width: '100%',
                maxWidth: '720px',
                padding: '24px',
                textAlign: 'left',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                boxShadow: '0 16px 40px -10px rgba(99, 102, 241, 0.2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.25rem' }}>💬</span>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                    How are you feeling right now?
                  </h3>
                </div>
                <span className="badge-minimal badge-indigo">Instant AI Check-in</span>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {moods.map((m, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedMood(idx)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      fontWeight: selectedMood === idx ? 600 : 400,
                      backgroundColor: selectedMood === idx ? '#6366f1' : 'var(--bg-subcard)',
                      color: selectedMood === idx ? '#ffffff' : 'var(--text-main)',
                      border: selectedMood === idx ? '1px solid #818cf8' : '1px solid var(--border-color)',
                      boxShadow: selectedMood === idx ? '0 4px 12px rgba(99, 102, 241, 0.35)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </motion.button>
                ))}
              </div>

              {selectedMood !== null && moods[selectedMood] && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    padding: '14px 18px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(99, 102, 241, 0.12)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: 500 }}>
                    {moods[selectedMood]?.rec}
                  </span>
                  <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                    <Link
                      to={isAuthenticated ? "/assessment/categories" : "/auth/register"}
                      className="btn-primary"
                      style={{ height: '36px', padding: '0 16px', fontSize: '0.825rem', whiteSpace: 'nowrap' }}
                    >
                      Start Check-in →
                    </Link>
                  </motion.div>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* Metrics Row */}
          <motion.div
            variants={itemVariants}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              width: '100%',
              maxWidth: '920px',
            }}
          >
            {metrics.map((m, idx) => (
              <div key={idx} className="card-minimal card-glow-hover" style={{ textAlign: 'center', padding: '24px 20px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1', marginBottom: '4px' }}>{m.value}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{m.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Feature Showcase Grid */}
          <motion.div
            variants={itemVariants}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '24px',
              width: '100%',
              textAlign: 'left',
            }}
          >
            {features.map((feat, idx) => (
              <div key={idx} className="card-minimal card-glow-hover">
                <span className="badge-minimal badge-indigo" style={{ marginBottom: '16px' }}>{feat.tag}</span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '8px' }}>{feat.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{feat.description}</p>
              </div>
            ))}
          </motion.div>

          {/* Interactive Feature Demo Showcase (Tabs) */}
          <motion.div variants={itemVariants} style={{ width: '100%', maxWidth: '1000px', textAlign: 'left' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <span className="badge-minimal badge-indigo" style={{ marginBottom: '8px' }}>Interactive Product Preview</span>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0' }}>
                Explore Platform Features Live
              </h2>
            </div>

            {/* Demo Tabs Nav */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setActiveDemoTab('screening')}
                className="btn-secondary"
                style={{
                  height: '42px',
                  backgroundColor: activeDemoTab === 'screening' ? '#6366f1' : 'var(--bg-card)',
                  color: activeDemoTab === 'screening' ? '#ffffff' : 'var(--text-main)',
                  border: activeDemoTab === 'screening' ? '1px solid #818cf8' : '1px solid var(--border-color)',
                }}
              >
                📋 Standardized Screening
              </button>
              <button
                onClick={() => setActiveDemoTab('ai')}
                className="btn-secondary"
                style={{
                  height: '42px',
                  backgroundColor: activeDemoTab === 'ai' ? '#6366f1' : 'var(--bg-card)',
                  color: activeDemoTab === 'ai' ? '#ffffff' : 'var(--text-main)',
                  border: activeDemoTab === 'ai' ? '1px solid #818cf8' : '1px solid var(--border-color)',
                }}
              >
                💬 AI Therapeutic Assistant
              </button>
              <button
                onClick={() => setActiveDemoTab('analytics')}
                className="btn-secondary"
                style={{
                  height: '42px',
                  backgroundColor: activeDemoTab === 'analytics' ? '#6366f1' : 'var(--bg-card)',
                  color: activeDemoTab === 'analytics' ? '#ffffff' : 'var(--text-main)',
                  border: activeDemoTab === 'analytics' ? '1px solid #818cf8' : '1px solid var(--border-color)',
                }}
              >
                📊 Progress Analytics Simulator
              </button>
            </div>

            {/* Demo Tab Content Container */}
            <div className="card-glass" style={{ minHeight: '320px', padding: '28px', border: '1px solid #6366f1' }}>
              {activeDemoTab === 'screening' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px' }}>PHQ-9 Depression Scale • Question 3 of 9</span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '16px' }}>
                    Over the last 2 weeks, how often have you been bothered by trouble falling or staying asleep, or sleeping too much?
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                    {['Not at all (0)', 'Several days (1)', 'More than half the days (2)', 'Nearly every day (3)'].map((opt, i) => (
                      <div key={i} style={{ padding: '14px', borderRadius: '12px', backgroundColor: i === 1 ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-subcard)', border: i === 1 ? '1px solid #6366f1' : '1px solid var(--border-color)', fontWeight: i === 1 ? 600 : 400, fontSize: '0.9rem' }}>
                        {opt}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeDemoTab === 'ai' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>Ψ</div>
                    <div style={{ backgroundColor: 'var(--bg-subcard)', padding: '12px 16px', borderRadius: '14px', fontSize: '0.9rem', maxWidth: '80%', lineHeight: 1.5 }}>
                      Hello! I am your AI Therapeutic Assistant. How have your anxiety or stress levels felt this past week?
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ backgroundColor: '#6366f1', color: '#fff', padding: '12px 16px', borderRadius: '14px', fontSize: '0.9rem', maxWidth: '80%', lineHeight: 1.5 }}>
                      I have been feeling overwhelmed at work and struggling to sleep peacefully at night.
                    </div>
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Extracted Symptoms:</span>
                    <span className="badge-minimal badge-indigo">Anxiety (92%)</span>
                    <span className="badge-minimal badge-warning">Insomnia (88%)</span>
                  </div>
                </motion.div>
              )}

              {activeDemoTab === 'analytics' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                        Interactive 4-Week Recovery Trajectory (PHQ-9)
                      </h3>
                      <span style={{ fontSize: '0.85rem', color: currentTrajectory.statusColor, fontWeight: 600 }}>
                        {currentTrajectory.label}: Score {currentTrajectory.score}/27 — {currentTrajectory.severity}
                      </span>
                    </div>
                    <span className="badge-minimal" style={{ backgroundColor: `${currentTrajectory.statusColor}20`, color: currentTrajectory.statusColor, border: `1px solid ${currentTrajectory.statusColor}40` }}>
                      {currentTrajectory.severity}
                    </span>
                  </div>

                  {/* Slider Control */}
                  <div style={{ marginBottom: '24px', backgroundColor: 'var(--bg-subcard)', padding: '16px', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      <span>Drag timeline:</span>
                      <span>Showing Week {trajectoryWeek} of 4</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="4"
                      step="1"
                      value={trajectoryWeek}
                      onChange={(e) => setTrajectoryWeek(Number(e.target.value))}
                      className="trajectory-slider"
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                      <span>Week 1 (Severe)</span>
                      <span>Week 2 (Moderate)</span>
                      <span>Week 3 (Mild)</span>
                      <span>Week 4 (Remission)</span>
                    </div>
                  </div>

                  {/* Dynamic SVG Chart */}
                  <div style={{ height: '140px', width: '100%', position: 'relative' }}>
                    <svg width="100%" height="100%" viewBox="0 0 500 120" preserveAspectRatio="none">
                      <polyline fill="none" stroke="#6366f1" strokeWidth="3" points="20,20 160,48 300,72 460,92" strokeDasharray="6 4" opacity="0.4" />
                      <circle cx="20" cy="20" r="5" fill="#ef4444" />
                      <circle cx="160" cy="48" r="5" fill="#f59e0b" />
                      <circle cx="300" cy="72" r="5" fill="#3b82f6" />
                      <circle cx="460" cy="92" r="6" fill="#10b981" />
                    </svg>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* 3-Step Process Section */}
          <motion.div variants={itemVariants} style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <span className="badge-minimal badge-indigo" style={{ marginBottom: '8px' }}>Structured Workflow</span>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0' }}>
                How MindLoom Works
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {steps.map((st, i) => (
                <div key={i} className="card-minimal card-glow-hover" style={{ position: 'relative' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1', opacity: 0.4, marginBottom: '8px' }}>{st.step}</div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>{st.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{st.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Clinical Science, Privacy & Safety Trust Grid */}
          <motion.div variants={itemVariants} style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <span className="badge-minimal badge-indigo" style={{ marginBottom: '8px' }}>Clinical Standards &amp; Safety</span>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0' }}>
                Built on Trust, Privacy &amp; Clinical Evidence
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '20px' }}>
              {trustBadges.map((badge, idx) => (
                <div key={idx} className="card-minimal card-glow-hover" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ fontSize: '1.75rem' }}>{badge.icon}</div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>{badge.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{badge.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Meet Our Team Section */}
          <motion.div variants={itemVariants} style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ textAlign: 'center', marginBottom: '36px' }}>
              <span className="badge-minimal badge-indigo" style={{ marginBottom: '8px' }}>The Builders Behind MindLoom</span>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0' }}>
                Meet Our Clinical &amp; Engineering Team
              </h2>
              <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '8px auto 0 auto' }}>
                A multidisciplinary team of engineers, clinical researchers, and product designers building evidence-based mental healthcare technology.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
              {teamMembers.map((member, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="card-minimal card-glow-hover"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    padding: '24px 20px',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      background: member.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.75rem',
                      marginBottom: '16px',
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
                    }}
                  >
                    {member.avatar}
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
                    {member.name}
                  </h3>
                  <span className="badge-minimal badge-indigo" style={{ fontSize: '0.75rem', marginBottom: '12px' }}>
                    {member.role}
                  </span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                    {member.bio}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* FAQ Accordion Section */}
          <motion.div variants={itemVariants} style={{ width: '100%', maxWidth: '900px', textAlign: 'left' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <span className="badge-minimal badge-indigo" style={{ marginBottom: '8px' }}>Frequently Asked Questions</span>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0' }}>
                Everything You Need to Know
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="card-minimal card-glow-hover"
                    style={{ cursor: 'pointer', padding: '18px 24px' }}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)', margin: 0 }}>{faq.q}</h4>
                      <span style={{ fontSize: '1.25rem', color: '#6366f1', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}>
                        ↓
                      </span>
                    </div>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginTop: '12px', margin: 0, paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>

        </motion.div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '24px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        MindLoom is an AI assistant for psychological self-reflection and screening, not a replacement for professional clinical emergency care.
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', color: 'var(--text-main)' }}>
      <div className="card-minimal" style={{ textAlign: 'center', maxWidth: '400px', width: '100%' }}>
        <h1 style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--text-muted)', margin: 0 }}>404</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>The requested page could not be found.</p>
        <Link to="/" className="btn-primary" style={{ width: '100%' }}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '12px',
            background: 'var(--bg-card)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Protected Patient Routes */}
        <Route
          path="/patient/dashboard"
          element={
            <ProtectedRoute>
              <PatientDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/profile"
          element={
            <ProtectedRoute>
              <ProfileManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />
        {/* Route Alias Redirects */}
        <Route path="/patient/analytics" element={<Navigate to="/analytics" replace />} />
        <Route path="/patient/assessments" element={<Navigate to="/assessment/categories" replace />} />
        <Route path="/patient/ai-chat" element={<Navigate to="/ai/chat" replace />} />

        {/* Protected Assessment Routes */}
        <Route
          path="/assessment/categories"
          element={
            <ProtectedRoute>
              <CategorySelectionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment/session/:sessionId"
          element={
            <ProtectedRoute>
              <QuestionnaireSessionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment/results/:sessionId"
          element={
            <ProtectedRoute>
              <AssessmentResultsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment/history"
          element={
            <ProtectedRoute>
              <AssessmentHistoryPage />
            </ProtectedRoute>
          }
        />

        {/* Protected AI Routes */}
        <Route
          path="/ai/chat"
          element={
            <ProtectedRoute>
              <AIChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/chat/:conversationId"
          element={
            <ProtectedRoute>
              <AIChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/history"
          element={
            <ProtectedRoute>
              <AIConversationHistoryPage />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
