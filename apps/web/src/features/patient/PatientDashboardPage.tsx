import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import { patientService, DashboardData } from './patientService';
import { Navbar } from '../../components/common/Navbar';

export const PatientDashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const result = await patientService.getDashboard();
        setData(result);
      } catch {
        toast.error('Failed to load dashboard data.');
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  };

  const profileCompleteness = (data as any)?.profileCompleteness || 60;

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
        <Navbar />
        <main style={{ flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ width: '100%', height: '180px', backgroundColor: 'var(--bg-card)', borderRadius: '18px', marginBottom: '24px', animation: 'pulse 1.5s infinite' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ height: '100px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
            <div style={{ height: '100px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
            <div style={{ height: '100px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
      <Navbar />

      <main style={{ flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '40px 24px 80px 24px' }}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Hero Welcome Card */}
          <motion.div
            variants={itemVariants}
            className="card-glass-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.14), rgba(168, 85, 247, 0.14))',
              padding: '32px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span className="badge-minimal badge-indigo" style={{ padding: '6px 14px' }}>
                Patient Portal • Active Session
              </span>
              <span className="badge-minimal badge-success">
                <span className="pulse-online" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                Encrypted
              </span>
            </div>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0 8px 0', letterSpacing: '-0.025em' }}>
              {data?.greeting || `Hello, ${user?.firstName || 'Patient'}`} 👋
            </h1>
            <p style={{ fontSize: '0.975rem', color: 'var(--text-muted)', maxWidth: '640px', margin: 0, lineHeight: 1.6 }}>
              Welcome back to your safe space. Explore psychological self-assessments, engage in AI therapy, or review your clinical score progression.
            </p>
          </motion.div>

          {/* Quick Actions Grid */}
          <motion.div
            variants={itemVariants}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}
          >
            <Link to="/ai/chat" style={{ textDecoration: 'none' }}>
              <motion.div whileHover={{ y: -4 }} className="card-minimal card-glow-hover" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', fontSize: '1.4rem' }}>
                  💬
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 2px 0' }}>AI Therapeutic Chat</h3>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>Real-time symptom exploration</p>
                </div>
              </motion.div>
            </Link>

            <Link to="/assessment/categories" style={{ textDecoration: 'none' }}>
              <motion.div whileHover={{ y: -4 }} className="card-minimal card-glow-hover" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(168, 85, 247, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7', fontSize: '1.4rem' }}>
                  📋
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 2px 0' }}>Screening Scales</h3>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>PHQ-9, GAD-7 &amp; clinical scales</p>
                </div>
              </motion.div>
            </Link>

            <Link to="/analytics" style={{ textDecoration: 'none' }}>
              <motion.div whileHover={{ y: -4 }} className="card-minimal card-glow-hover" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', fontSize: '1.4rem' }}>
                  📊
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 2px 0' }}>Clinical Analytics</h3>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: 0 }}>Progress charts &amp; PDF exports</p>
                </div>
              </motion.div>
            </Link>
          </motion.div>

          {/* Profile Completeness & Emergency Contact */}
          <motion.div
            variants={itemVariants}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}
          >
            <div className="card-minimal card-glow-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Profile Completeness</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#818cf8' }}>{profileCompleteness}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-subcard)', borderRadius: '4px', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${profileCompleteness}%` }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  style={{ height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius: '4px' }}
                />
              </div>
            </div>

            <div className="card-minimal card-glow-hover" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '2px' }}>Safety &amp; Emergency Lifeline</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>24/7 Crisis Hotline support available</div>
              </div>
              <span className="badge-minimal badge-success">Active 988 Protocol</span>
            </div>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};
