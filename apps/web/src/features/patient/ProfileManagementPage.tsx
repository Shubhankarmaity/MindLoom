import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { patientService } from './patientService';
import { useAuthStore } from '../../stores/authStore';
import { Navbar } from '../../components/common/Navbar';
import type { IPatientProfile } from '@mindloom/shared-types';

export const ProfileManagementPage: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'personal' | 'emergency' | 'preferences'>('personal');
  const [profile, setProfile] = useState<IPatientProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm<Partial<IPatientProfile>>();

  useEffect(() => {
    async function loadProfile() {
      try {
        const p = await patientService.getProfile();
        setProfile(p);
        reset(p);
      } catch {
        toast.error('Failed to load profile.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, [reset]);

  const onSubmit = async (formData: Partial<IPatientProfile>) => {
    setIsSaving(true);
    try {
      const updated = await patientService.updateProfile(formData);
      setProfile(updated);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setIsSaving(false);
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
        <main style={{ flex: 1, maxWidth: '900px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ width: '100%', height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '18px', animation: 'pulse 1.5s infinite' }} />
        </main>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, maxWidth: '900px', width: '100%', margin: '0 auto', padding: '40px 24px 80px 24px' }}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Completeness Card */}
          <motion.div variants={itemVariants} className="card-minimal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 2px 0' }}>
                  {user?.firstName} {user?.lastName}
                </h1>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>{user?.email}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="badge-minimal badge-indigo">
                  Profile {profile?.profileCompleteness || 60}% Complete
                </span>
              </div>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-subcard)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${profile?.profileCompleteness || 60}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)' }} />
            </div>
          </motion.div>

          {/* Nav Tabs */}
          <motion.div variants={itemVariants} style={{ display: 'flex', gap: '8px' }}>
            {(['personal', 'emergency', 'preferences'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="btn-secondary"
                style={{
                  height: '38px',
                  backgroundColor: activeTab === tab ? '#6366f1' : 'var(--bg-card)',
                  color: activeTab === tab ? '#ffffff' : 'var(--text-main)',
                  textTransform: 'capitalize',
                }}
              >
                {tab} Details
              </button>
            ))}
          </motion.div>

          {/* Form Content */}
          <motion.div variants={itemVariants} className="card-minimal">
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              
              {activeTab === 'personal' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Date of Birth</label>
                    <input type="date" className="input-minimal" {...register('dateOfBirth' as any)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Gender Identity</label>
                    <select className="input-minimal" {...register('gender' as any)}>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non_binary">Non-Binary</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Preferred Language</label>
                    <input type="text" placeholder="English" className="input-minimal" {...register('preferredLanguage' as any)} />
                  </div>
                </>
              )}

              {activeTab === 'emergency' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Contact Name</label>
                    <input type="text" placeholder="Full Name" className="input-minimal" {...register('emergencyContact.name' as any)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Relationship</label>
                    <input type="text" placeholder="Parent, Spouse, Friend..." className="input-minimal" {...register('emergencyContact.relationship' as any)} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }}>Phone Number</label>
                    <input type="tel" placeholder="+1 (555) 000-0000" className="input-minimal" {...register('emergencyContact.phone' as any)} />
                  </div>
                </>
              )}

              {activeTab === 'preferences' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ accentColor: '#6366f1', width: '18px', height: '18px' }} {...register('preferences.emailNotifications' as any)} />
                    Receive daily mood reflection &amp; assessment email reminders
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ accentColor: '#6366f1', width: '18px', height: '18px' }} {...register('preferences.aiPersonalization' as any)} />
                    Allow AI Assistant to utilize past completed scores for contextual guidance
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                <button type="submit" disabled={isSaving} className="btn-primary" style={{ height: '42px', padding: '0 24px' }}>
                  {isSaving ? 'Saving Changes...' : 'Save Profile Settings'}
                </button>
              </div>

            </form>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
};
