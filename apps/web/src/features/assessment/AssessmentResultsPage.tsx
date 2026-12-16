import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { assessmentService, AssessmentResultData } from './assessmentService';
import { Navbar } from '../../components/common/Navbar';
import { BubbleBackground } from '../../components/common/BubbleBackground';

interface GaugeMeterProps {
  score: number;
  maxScore: number;
  color: string;
  severityLabel: string;
}

const GaugeMeter: React.FC<GaugeMeterProps> = ({ score, maxScore, color, severityLabel }) => {
  const fraction = Math.min(Math.max(score / (maxScore || 1), 0), 1);
  const radius = 85;
  const strokeWidth = 14;
  const arcLength = Math.PI * radius; // ~267
  const strokeDashoffset = arcLength * (1 - fraction);
  const needleAngle = -90 + fraction * 180;

  return (
    <div style={{ position: 'relative', width: '240px', height: '140px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width="240" height="140" viewBox="0 0 200 120">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>

        {/* Background Track Arc */}
        <path
          d="M 15 105 A 85 85 0 0 1 185 105"
          fill="none"
          stroke="var(--bg-subcard)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Dynamic Score Fill Arc */}
        <motion.path
          d="M 15 105 A 85 85 0 0 1 185 105"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={arcLength}
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Needle Indicator */}
        <motion.g
          initial={{ rotate: -90 }}
          animate={{ rotate: needleAngle }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: '100px 105px' }}
        >
          <line x1="100" y1="105" x2="100" y2="35" stroke={color || '#6366f1'} strokeWidth="3" strokeLinecap="round" />
          <circle cx="100" cy="105" r="7" fill={color || '#6366f1'} stroke="#ffffff" strokeWidth="2" />
        </motion.g>
      </svg>

      {/* Center Score Overlay */}
      <div style={{ position: 'absolute', bottom: '5px', textAlign: 'center' }}>
        <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>
          {score}
          <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}> / {maxScore}</span>
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: color || '#818cf8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {severityLabel}
        </span>
      </div>
    </div>
  );
};

export const AssessmentResultsPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [data, setData] = useState<AssessmentResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadResult() {
      if (!sessionId) return;
      try {
        const result = await assessmentService.getResult(sessionId);
        setData(result);
      } catch {
        toast.error('Failed to load assessment results.');
      } finally {
        setIsLoading(false);
      }
    }
    loadResult();
  }, [sessionId]);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading || !data) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, maxWidth: '900px', width: '100%', margin: '0 auto', padding: '40px 24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="card-minimal" style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px auto', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>Calculating clinical score &amp; severity metrics...</p>
          </div>
        </main>
      </div>
    );
  }

  const { result, severityScale } = data;
  const statusColor = result.severity.color || '#f59e0b';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <BubbleBackground />
      <Navbar />

      <main style={{ flex: 1, maxWidth: '1000px', width: '100%', margin: '0 auto', padding: '36px 24px 80px 24px', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '28px' }}>
        
        {/* Top Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <Link to="/patient/dashboard" className="btn-ghost" style={{ height: '38px', padding: '0 12px' }}>
            ← Back to Dashboard
          </Link>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={handlePrint} className="btn-secondary" style={{ height: '38px', padding: '0 14px', fontSize: '0.825rem' }}>
              🖨️ Export PDF / Print Report
            </button>
            <Link to="/analytics" className="btn-primary" style={{ height: '38px', padding: '0 14px', fontSize: '0.825rem' }}>
              📊 View Analytics Breakdown →
            </Link>
            <Link to="/assessment/history" className="btn-secondary" style={{ height: '38px', padding: '0 14px', fontSize: '0.825rem' }}>
              History
            </Link>
          </div>
        </div>

        {/* Score & Gauge Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="card-glass-glow"
          style={{ textAlign: 'center', padding: '36px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' }}
        >
          <span className="badge-minimal badge-indigo" style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
            {result.questionnaire.category} • Clinical Score Report
          </span>

          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, letterSpacing: '-0.02em' }}>
            {result.questionnaire.title}
          </h1>

          {/* Interactive Gauge Meter */}
          <GaugeMeter
            score={result.scores.totalScore}
            maxScore={result.scores.maxPossibleScore}
            color={statusColor}
            severityLabel={result.severity.label}
          />

          <div
            className="badge-minimal"
            style={{
              padding: '8px 18px',
              borderRadius: '20px',
              fontSize: '0.875rem',
              fontWeight: 700,
              backgroundColor: `${statusColor}18`,
              color: statusColor,
              border: `1px solid ${statusColor}40`,
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: statusColor, display: 'inline-block' }} />
            Severity Classification: {result.severity.label}
          </div>

          {result.changeFromPrevious && (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              Score Delta: <strong style={{ color: '#818cf8', textTransform: 'capitalize' }}>{result.changeFromPrevious.trend}</strong> ({result.changeFromPrevious.scoreDelta > 0 ? '+' : ''}{result.changeFromPrevious.scoreDelta} pts vs previous assessment)
            </p>
          )}
        </motion.div>

        {/* Severity Range Scale Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="card-minimal"
        >
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '14px' }}>
            DSM-5 Severity Scale Ranges
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
            {severityScale.map((scale, idx) => {
              const isCurrent = scale.label.toLowerCase() === result.severity.label.toLowerCase();
              return (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '14px',
                    textAlign: 'center',
                    backgroundColor: isCurrent ? 'rgba(99, 102, 241, 0.18)' : 'var(--bg-subcard)',
                    border: isCurrent ? '1px solid #6366f1' : '1px solid var(--border-color)',
                    boxShadow: isCurrent ? '0 0 14px rgba(99, 102, 241, 0.25)' : 'none',
                    opacity: isCurrent ? 1 : 0.65,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: isCurrent ? '#ffffff' : 'var(--text-main)', display: 'block' }}>
                    {scale.label}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '2px', display: 'block' }}>
                    {scale.min}–{scale.max} pts
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Domain / Subscale Breakdown (when available, e.g. SMHA) */}
        {result.subscaleResults && result.subscaleResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="card-minimal"
          >
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
              Domain &amp; Section Analysis
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {result.subscaleResults.map((sub) => {
                const pct = sub.percentage ?? Math.round((sub.score / (sub.maxScore || 1)) * 100);
                const barColor = pct >= 70 ? '#ef4444' : pct >= 45 ? '#f59e0b' : pct >= 25 ? '#3b82f6' : '#10b981';
                return (
                  <div key={sub.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{sub.name}</span>
                      <span style={{ fontWeight: 700, color: barColor }}>
                        {sub.score} / {sub.maxScore} ({pct}%)
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-subcard)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', backgroundColor: barColor, borderRadius: '4px', transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Clinical Interpretation & Recommendation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}
        >
          <div className="card-minimal card-glow-hover" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📋</span> Clinical Interpretation
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              {result.interpretation}
            </p>
          </div>

          <div className="card-minimal card-glow-hover" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>💡</span> Recommended Actions
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              {result.recommendation || 'Engage in daily mindfulness exercises, track your weekly score progression, and complete structured reflection modules.'}
            </p>
          </div>
        </motion.div>

        {/* Crisis Support Banner if personal-safety-alert detected */}
        {result.riskFlagsDetected?.includes('personal-safety-alert') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ padding: '18px 24px', borderRadius: '16px', backgroundColor: 'rgba(239, 68, 68, 0.14)', border: '1px solid #ef4444', display: 'flex', flexDirection: 'column', gap: '6px' }}
          >
            <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#ef4444', margin: 0 }}>
              🆘 Immediate Support Available (988 Lifeline)
            </h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-main)', margin: 0, lineHeight: 1.5 }}>
              You indicated thoughts of hurting yourself or not wanting to live. You are not alone—please reach out to the <strong>988 Suicide &amp; Crisis Lifeline</strong> (call or text 988 in the US/Canada), contact your campus counseling center, or reach out to a trusted person right away.
            </p>
          </motion.div>
        )}

        {/* Professional Consultation Warning */}
        {result.requiresProfessionalReferral && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="badge-warning"
            style={{ padding: '18px 24px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}
          >
            <h4 style={{ fontSize: '0.975rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🚨</span> Professional Clinical Referral Recommended
            </h4>
            <p style={{ fontSize: '0.875rem', margin: 0, lineHeight: 1.5 }}>
              Your assessment score indicates elevated symptoms. While MindLoom provides self-reflection exercises and AI symptom exploration, we strongly encourage discussing these results with a qualified healthcare physician or licensed mental health professional.
            </p>
          </motion.div>
        )}

      </main>
    </div>
  );
};

