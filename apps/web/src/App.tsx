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
      name: 'Sougata Baidya',
      role: 'Senior Full-Stack & Database Lead',
      avatar: '⚡',
      color: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
      bio: 'Designed the Node.js Express architecture, MongoDB Atlas cloud cluster, and secure auth modules.',
    },
    {
      name: 'Priya Sharma',
      role: 'Senior UI/UX & Frontend Lead',
      avatar: '🎨',
      color: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
      bio: 'Crafted the award-winning glassmorphic design system, Framer Motion transitions, and theme engine.',
    },
    {
      name: 'Rahul Verma',
      role: 'AI Clinical Data Scientist',
      avatar: '🧬',
      color: 'linear-gradient(135deg, #10b981, #3b82f6)',
      bio: 'Engineered natural language symptom extraction models and 988 emergency crisis detection rules.',
    },
    {
      name: 'Ananya Das',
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

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', position: 'relative', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
      <BubbleBackground />
      <Navbar />

      <main style={{ flex: 1, width: '100%', maxWidth: '1440px', margin: '0 auto', padding: '60px 24px 80px 24px', position: 'relative', zIndex: 1 }}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '64px' }}
        >
          {/* Hero Section */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '900px' }}>
            <motion.div variants={itemVariants}>
              <span className="badge-minimal badge-indigo" style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '20px' }}>
                🧠 Evidence-Based AI Assessment &amp; Digital Therapy Platform
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
                marginTop: '24px',
                marginBottom: '20px',
                color: 'var(--text-main)',
              }}
            >
              Understand and Nurture Your{' '}
              <span style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Mental Health Trajectory
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              style={{
                fontSize: '1.125rem',
                color: 'var(--text-muted)',
                maxWidth: '640px',
                lineHeight: 1.6,
                marginBottom: '36px',
              }}
            >
              Private, evidence-based psychological self-assessment, structured daily exercises, and intelligent progress tracking grounded in clinical science.
            </motion.p>

            <motion.div variants={itemVariants} style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {isAuthenticated ? (
                <Link to="/patient/dashboard" className="btn-primary" style={{ height: '48px', padding: '0 28px', fontSize: '1rem' }}>
                  Go to Patient Dashboard →
                </Link>
              ) : (
                <>
                  <Link to="/auth/register" className="btn-primary" style={{ height: '48px', padding: '0 28px', fontSize: '1rem' }}>
                    Get Started Free
                  </Link>
                  <Link to="/auth/login" className="btn-secondary" style={{ height: '48px', padding: '0 28px', fontSize: '1rem' }}>
                    Sign In
                  </Link>
                </>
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
              maxWidth: '900px',
            }}
          >
            {metrics.map((m, idx) => (
              <div key={idx} className="card-minimal" style={{ textAlign: 'center', padding: '20px' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#6366f1', marginBottom: '4px' }}>{m.value}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{m.label}</div>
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
              <div key={idx} className="card-minimal">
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
                  height: '40px',
                  backgroundColor: activeDemoTab === 'screening' ? '#6366f1' : 'var(--bg-card)',
                  color: activeDemoTab === 'screening' ? '#ffffff' : 'var(--text-main)',
                }}
              >
                📋 Standardized Screening
              </button>
              <button
                onClick={() => setActiveDemoTab('ai')}
                className="btn-secondary"
                style={{
                  height: '40px',
                  backgroundColor: activeDemoTab === 'ai' ? '#6366f1' : 'var(--bg-card)',
                  color: activeDemoTab === 'ai' ? '#ffffff' : 'var(--text-main)',
                }}
              >
                💬 AI Therapeutic Assistant
              </button>
              <button
                onClick={() => setActiveDemoTab('analytics')}
                className="btn-secondary"
                style={{
                  height: '40px',
                  backgroundColor: activeDemoTab === 'analytics' ? '#6366f1' : 'var(--bg-card)',
                  color: activeDemoTab === 'analytics' ? '#ffffff' : 'var(--text-main)',
                }}
              >
                📊 Progress Analytics
              </button>
            </div>

            {/* Demo Tab Content Container */}
            <div className="card-minimal" style={{ minHeight: '300px', padding: '28px', border: '1px solid #6366f1' }}>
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
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Extracted Symptoms:</span>
                    <span className="badge-minimal badge-indigo">Anxiety (92%)</span>
                    <span className="badge-minimal badge-warning">Insomnia (88%)</span>
                  </div>
                </motion.div>
              )}

              {activeDemoTab === 'analytics' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>4-Week Score Progression (PHQ-9)</h3>
                      <span style={{ fontSize: '0.8rem', color: '#10b981' }}>↓ 72% Clinical Symptom Reduction</span>
                    </div>
                    <span className="badge-minimal badge-success">Remission Range</span>
                  </div>
                  <div style={{ height: '140px', width: '100%' }}>
                    <svg width="100%" height="100%" viewBox="0 0 500 120" preserveAspectRatio="none">
                      <polyline fill="none" stroke="#6366f1" strokeWidth="3" points="20,100 160,70 300,40 460,20" />
                      <circle cx="20" cy="100" r="5" fill="#6366f1" />
                      <circle cx="160" cy="70" r="5" fill="#6366f1" />
                      <circle cx="300" cy="40" r="5" fill="#6366f1" />
                      <circle cx="460" cy="20" r="5" fill="#10b981" />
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
                <div key={i} className="card-minimal" style={{ position: 'relative' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1', opacity: 0.4, marginBottom: '8px' }}>{st.step}</div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>{st.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{st.desc}</p>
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
                  className="card-minimal"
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
                    className="card-minimal"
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
    <BrowserRouter>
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
