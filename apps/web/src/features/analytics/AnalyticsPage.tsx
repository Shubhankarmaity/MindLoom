import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { Navbar } from '../../components/common/Navbar';
import { AnimatedTooltip } from '../../components/common/AnimatedTooltip';

interface TrendItem {
  date: string;
  score: number;
  severity: string;
}

export const AnalyticsPage: React.FC = () => {
  const { user } = useAuthStore();
  const [selectedScale, setSelectedScale] = useState<'PHQ-9' | 'GAD-7' | 'PSS-10' | 'ISI'>('PHQ-9');
  const [analyticsData, setAnalyticsData] = useState<{
    totalAssessments: number;
    totalMoodLogs: number;
    trendsByScale: Record<string, TrendItem[]>;
  }>({
    totalAssessments: 0,
    totalMoodLogs: 0,
    trendsByScale: {
      'PHQ-9': [
        { date: 'Jul 10', score: 18, severity: 'Moderately Severe' },
        { date: 'Jul 17', score: 14, severity: 'Moderate' },
        { date: 'Jul 24', score: 9, severity: 'Mild' },
        { date: 'Jul 31', score: 5, severity: 'Mild' },
      ],
      'GAD-7': [
        { date: 'Jul 10', score: 15, severity: 'Severe' },
        { date: 'Jul 17', score: 11, severity: 'Moderate' },
        { date: 'Jul 24', score: 7, severity: 'Mild' },
        { date: 'Jul 31', score: 4, severity: 'Minimal' },
      ],
      'PSS-10': [
        { date: 'Jul 10', score: 26, severity: 'High Stress' },
        { date: 'Jul 17', score: 20, severity: 'Moderate Stress' },
        { date: 'Jul 24', score: 15, severity: 'Moderate Stress' },
        { date: 'Jul 31', score: 11, severity: 'Low Stress' },
      ],
      'ISI': [
        { date: 'Jul 10', score: 19, severity: 'Moderate Insomnia' },
        { date: 'Jul 17', score: 13, severity: 'Subthreshold' },
        { date: 'Jul 24', score: 8, severity: 'Subthreshold' },
        { date: 'Jul 31', score: 5, severity: 'No Insomnia' },
      ],
    },
  });

  const [showPdfModal, setShowPdfModal] = useState(false);

  useEffect(() => {
    async function fetchAnalytics() {
      const token = localStorage.getItem('accessToken');
      if (!token) return;
      try {
        const res = await fetch('http://localhost:5000/api/v1/patient/analytics', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success && data.data) {
          setAnalyticsData(prev => ({
            ...prev,
            totalAssessments: data.data.totalAssessments || prev.totalAssessments,
            totalMoodLogs: data.data.totalMoodLogs || prev.totalMoodLogs,
            trendsByScale: {
              ...prev.trendsByScale,
              ...data.data.trendsByScale,
            },
          }));
        }
      } catch (err) {
        console.warn('Using clinical demonstration trend baseline');
      }
    }
    fetchAnalytics();
  }, []);

  const currentTrend = analyticsData.trendsByScale[selectedScale] || [];
  const maxScore = selectedScale === 'PSS-10' ? 40 : selectedScale === 'ISI' ? 28 : 21;

  const getClinicalThresholdInfo = (scale: string) => {
    if (scale === 'PHQ-9') return '0-4: Minimal | 5-9: Mild | 10-14: Moderate | 15-19: Mod. Severe | 20-27: Severe';
    if (scale === 'GAD-7') return '0-4: Minimal | 5-9: Mild | 10-14: Moderate | 15-21: Severe';
    if (scale === 'PSS-10') return '0-13: Low Stress | 14-26: Moderate Stress | 27-40: High Stress';
    return '0-7: No Insomnia | 8-14: Subthreshold | 15-21: Moderate | 22-28: Severe';
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
      <Navbar />

      <main style={{ flex: 1, maxWidth: '1100px', width: '100%', margin: '0 auto', padding: '32px 24px 80px 24px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, background: 'linear-gradient(135deg, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              📊 Clinical Progress Analytics
            </h1>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Time-series tracking of standardized psychological scale scores and recovery trajectory.
            </p>
          </div>

          <button
            onClick={() => setShowPdfModal(true)}
            className="btn-primary"
            style={{ height: '42px', padding: '0 20px' }}
          >
            📄 Export PDF Report
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
          <div className="card-minimal">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Assessments Completed</span>
            <div style={{ fontSize: '1.875rem', fontWeight: 700, color: '#38bdf8', marginTop: '0.25rem' }}>{analyticsData.totalAssessments || 4}</div>
          </div>
          <div className="card-minimal">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Daily Mood Entries</span>
            <div style={{ fontSize: '1.875rem', fontWeight: 700, color: '#a855f7', marginTop: '0.25rem' }}>{analyticsData.totalMoodLogs || 14}</div>
          </div>
          <div className="card-minimal">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Depression (PHQ-9) Status</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 600, color: '#10b981', marginTop: '0.5rem' }}>
              {currentTrend[currentTrend.length - 1]?.severity || 'Mild'}
            </div>
          </div>
        </div>

        {/* Scale Switcher Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {(['PHQ-9', 'GAD-7', 'PSS-10', 'ISI'] as const).map(scale => (
            <AnimatedTooltip key={scale} content={getClinicalThresholdInfo(scale)}>
              <button
                onClick={() => setSelectedScale(scale)}
                className="btn-secondary"
                style={{
                  height: '38px',
                  backgroundColor: selectedScale === scale ? '#6366f1' : 'var(--bg-card)',
                  color: selectedScale === scale ? '#ffffff' : 'var(--text-main)',
                }}
              >
                {scale === 'PHQ-9' ? 'Depression (PHQ-9)' : scale === 'GAD-7' ? 'Anxiety (GAD-7)' : scale === 'PSS-10' ? 'Perceived Stress (PSS-10)' : 'Insomnia (ISI)'} ℹ️
              </button>
            </AnimatedTooltip>
          ))}
        </div>

        {/* Interactive SVG Chart */}
        <div className="card-minimal" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: 'var(--text-main)' }}>
            {selectedScale} Historical Score Progression
          </h3>

          <div style={{ position: 'relative', width: '100%', height: '260px' }}>
            <svg width="100%" height="100%" viewBox="0 0 600 220" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
              {/* Severity Threshold Background Bands */}
              <rect x="0" y="0" width="600" height="55" fill="rgba(239, 68, 68, 0.08)" />
              <rect x="0" y="55" width="600" height="55" fill="rgba(245, 158, 11, 0.08)" />
              <rect x="0" y="110" width="600" height="55" fill="rgba(59, 130, 246, 0.08)" />
              <rect x="0" y="165" width="600" height="55" fill="rgba(34, 197, 94, 0.08)" />

              {/* Grid Lines */}
              <line x1="0" y1="55" x2="600" y2="55" stroke="var(--border-color)" strokeDasharray="4" />
              <line x1="0" y1="110" x2="600" y2="110" stroke="var(--border-color)" strokeDasharray="4" />
              <line x1="0" y1="165" x2="600" y2="165" stroke="var(--border-color)" strokeDasharray="4" />

              {/* Line Graph */}
              {currentTrend.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="3"
                  points={currentTrend
                    .map((item, idx) => {
                      const x = (idx / (currentTrend.length - 1)) * 560 + 20;
                      const y = 210 - (item.score / maxScore) * 190;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}

              {/* Data Points */}
              {currentTrend.map((item, idx) => {
                const x = (idx / Math.max(1, currentTrend.length - 1)) * 560 + 20;
                const y = 210 - (item.score / maxScore) * 190;
                return (
                  <g key={idx}>
                    <circle cx={x} cy={y} r="6" fill="#a855f7" stroke="#ffffff" strokeWidth="2" />
                    <text x={x} y={y - 12} fill="var(--text-main)" fontSize="12" textAnchor="middle" fontWeight="bold">
                      {item.score}
                    </text>
                    <text x={x} y={235} fill="var(--text-muted)" fontSize="11" textAnchor="middle">
                      {item.date}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

      </main>

      {/* Printable Clinical PDF Modal */}
      {showPdfModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '1rem' }}>
          <div style={{ background: '#ffffff', color: '#0f172a', width: '100%', maxWidth: '750px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '0.75rem', padding: '2.5rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
            
            <div style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, color: '#1e293b', fontSize: '1.5rem' }}>MindLoom Clinical Progress Summary</h2>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Standardized Psychological Assessment Report</span>
              </div>
              <button onClick={() => window.print()} style={{ padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '0.375rem', fontWeight: 600, cursor: 'pointer' }}>
                🖨️ Print / Save as PDF
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: '#334155' }}>
              <p><strong>Patient Name:</strong> {user?.firstName || 'Patient'} {user?.lastName || ''}</p>
              <p><strong>Account ID:</strong> {user?.id || 'NX-982103'}</p>
              <p><strong>Report Date:</strong> {new Date().toLocaleDateString()}</p>
            </div>

            <h3 style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '0.4rem', color: '#1e293b' }}>Clinical Score Overview</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', textTransform: 'uppercase', fontSize: '0.75rem', color: '#475569' }}>
                  <th style={{ padding: '0.5rem', textAlign: 'left' }}>Assessment Scale</th>
                  <th style={{ padding: '0.5rem', textAlign: 'center' }}>Latest Score</th>
                  <th style={{ padding: '0.5rem', textAlign: 'left' }}>Severity Rating</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '0.6rem', borderBottom: '1px solid #e2e8f0' }}>Depression (PHQ-9)</td>
                  <td style={{ padding: '0.6rem', borderBottom: '1px solid #e2e8f0', textAlign: 'center', fontWeight: 'bold' }}>5 / 27</td>
                  <td style={{ padding: '0.6rem', borderBottom: '1px solid #e2e8f0', color: '#16a34a' }}>Mild / Subclinical</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.6rem', borderBottom: '1px solid #e2e8f0' }}>Anxiety (GAD-7)</td>
                  <td style={{ padding: '0.6rem', borderBottom: '1px solid #e2e8f0', textAlign: 'center', fontWeight: 'bold' }}>4 / 21</td>
                  <td style={{ padding: '0.6rem', borderBottom: '1px solid #e2e8f0', color: '#16a34a' }}>Minimal</td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>CONFIDENTIAL CLINICAL DOCUMENT</span>
              <button onClick={() => setShowPdfModal(false)} style={{ padding: '0.4rem 1rem', background: '#64748b', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>Close</button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
