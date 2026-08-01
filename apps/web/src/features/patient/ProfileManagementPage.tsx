import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { patientService } from './patientService';
import { useAuthStore } from '../../stores/authStore';
import type { IPatientProfile } from '@psychoai/shared-types';

export const ProfileManagementPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'personal' | 'medical' | 'emergency' | 'preferences'>('personal');
  const [profile, setProfile] = useState<IPatientProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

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

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmation !== 'DELETE MY ACCOUNT') {
      toast.error('Please type "DELETE MY ACCOUNT" exactly to confirm.');
      return;
    }
    try {
      const msg = await patientService.deleteAccount(deletePassword, deleteReason);
      toast.success(msg);
      logout();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to request account deletion.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="flex items-center gap-2 text-sm font-medium text-surface-600 hover:text-primary-600">
            ← Back to Dashboard
          </Link>
          <h1 className="text-lg font-bold text-surface-800">Profile Settings</h1>
          <button onClick={logout} className="btn-ghost btn-sm">Sign Out</button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Profile Completeness Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-surface-200 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-surface-800">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-xs text-surface-500">{user?.email}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-surface-500">Completeness</span>
              <p className="text-2xl font-bold text-primary-600">
                {profile?.profileCompleteness || 15}%
              </p>
            </div>
          </div>
          <div className="h-2 w-full bg-surface-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 transition-all duration-500"
              style={{ width: `${profile?.profileCompleteness || 15}%` }}
            />
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-surface-200 gap-4 overflow-x-auto">
          {[
            { id: 'personal', label: 'Personal Info' },
            { id: 'medical', label: 'Medical Background' },
            { id: 'emergency', label: 'Emergency Contact' },
            { id: 'preferences', label: 'Preferences & Account' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-surface-500 hover:text-surface-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl p-6 shadow-sm border border-surface-200 space-y-6">
          {/* Tab 1: Personal Info */}
          {activeTab === 'personal' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-surface-800">Personal Information</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="dateOfBirth">Date of Birth</label>
                  <input id="dateOfBirth" type="date" className="input" {...register('dateOfBirth')} />
                </div>

                <div>
                  <label className="label" htmlFor="gender">Gender</label>
                  <select id="gender" className="input" {...register('gender')}>
                    <option value="">Select Gender</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="non-binary">Non-Binary</option>
                    <option value="prefer-not-to-say">Prefer Not to Say</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="phone">Phone Number</label>
                  <input id="phone" type="tel" placeholder="+91-9876543210" className="input" {...register('phone')} />
                </div>

                <div>
                  <label className="label" htmlFor="occupation">Occupation</label>
                  <input id="occupation" type="text" placeholder="Student, Manager..." className="input" {...register('occupation')} />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Medical Background */}
          {activeTab === 'medical' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-surface-800">Medical Background</h3>
              <p className="text-xs text-surface-500">
                Optional background context to tailor your assessment results.
              </p>

              <div>
                <label className="label" htmlFor="therapistName">Current Therapist / Counselor Name (Optional)</label>
                <input id="therapistName" type="text" placeholder="Dr. Jane Smith" className="input" {...register('medicalHistory.therapistName')} />
              </div>

              <div>
                <label className="label" htmlFor="notes">Additional Background Notes</label>
                <textarea
                  id="notes"
                  rows={4}
                  placeholder="Any previous therapy experience, stress factors, or context..."
                  className="input"
                  {...register('medicalHistory.notes')}
                />
              </div>
            </div>
          )}

          {/* Tab 3: Emergency Contact */}
          {activeTab === 'emergency' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-surface-800">Emergency Contact</h3>
              <p className="text-xs text-surface-500">
                In case of a severe crisis or risk detection, who should be reached out to?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="emergencyName">Contact Name</label>
                  <input id="emergencyName" type="text" placeholder="Full Name" className="input" {...register('emergencyContact.name')} />
                </div>

                <div>
                  <label className="label" htmlFor="emergencyRelationship">Relationship</label>
                  <input id="emergencyRelationship" type="text" placeholder="Parent, Spouse, Friend..." className="input" {...register('emergencyContact.relationship')} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="emergencyPhone">Phone Number</label>
                  <input id="emergencyPhone" type="tel" placeholder="+91-9876543210" className="input" {...register('emergencyContact.phone')} />
                </div>

                <div>
                  <label className="label" htmlFor="emergencyEmail">Email (Optional)</label>
                  <input id="emergencyEmail" type="email" placeholder="contact@example.com" className="input" {...register('emergencyContact.email')} />
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Preferences & Account */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-surface-800">Preferences</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="preferredTime">Preferred Therapy Activity Time</label>
                    <select id="preferredTime" className="input" {...register('preferences.therapyPreferences.preferredTime')}>
                      <option value="morning">Morning</option>
                      <option value="afternoon">Afternoon</option>
                      <option value="evening">Evening</option>
                      <option value="night">Night</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Danger Zone: Account Deletion */}
              <div className="pt-6 border-t border-surface-200 space-y-4">
                <h3 className="text-base font-semibold text-red-600">Danger Zone — Delete Account</h3>
                <p className="text-xs text-surface-500">
                  Requesting account deletion will soft-delete your profile for 30 days before permanently purging sensitive data.
                </p>

                <div className="bg-red-50 p-4 rounded-xl border border-red-200 space-y-3">
                  <div>
                    <label className="label text-red-700" htmlFor="delPassword">Password</label>
                    <input
                      id="delPassword"
                      type="password"
                      placeholder="••••••••"
                      className="input"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="label text-red-700" htmlFor="delReason">Reason for leaving (Optional)</label>
                    <input
                      id="delReason"
                      type="text"
                      placeholder="Optional feedback..."
                      className="input"
                      value={deleteReason}
                      onChange={(e) => setDeleteReason(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="label text-red-700" htmlFor="delConfirm">
                      Type <strong>DELETE MY ACCOUNT</strong> to confirm
                    </label>
                    <input
                      id="delConfirm"
                      type="text"
                      placeholder="DELETE MY ACCOUNT"
                      className="input"
                      value={deleteConfirmation}
                      onChange={(e) => setDeleteConfirmation(e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="btn-danger btn-sm"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'preferences' && (
            <div className="pt-4 border-t border-surface-100 flex justify-end">
              <button type="submit" disabled={isSaving} className="btn-primary">
                {isSaving ? 'Saving Changes...' : 'Save Profile'}
              </button>
            </div>
          )}
        </form>
      </main>
    </div>
  );
};
