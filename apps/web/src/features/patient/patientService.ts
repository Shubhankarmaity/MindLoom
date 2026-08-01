import { api } from '../../services/api';
import type { IPatientProfile, IApiResponse } from '@psychoai/shared-types';

export interface DashboardData {
  greeting: string;
  todayActivities: {
    total: number;
    completed: number;
    activities: Array<{
      id: string;
      title: string;
      type: string;
      status: string;
      estimatedMinutes: number;
      scheduledTime: string;
      completedAt?: string;
    }>;
  };
  activeTherapyPlan: {
    id: string;
    title: string;
    category: string;
    compliance: number;
    currentStreak: number;
  } | null;
  latestAssessment: {
    id: string;
    questionnaire: string;
    category: string;
    score: number;
    maxScore: number;
    severity: string;
    severityColor: string;
    date: string;
    trend: string | null;
  } | null;
  unreadNotifications: number;
  quickActions: Array<{ label: string; route: string }>;
}

export const patientService = {
  async getProfile(): Promise<IPatientProfile> {
    const { data } = await api.get<IApiResponse<{ profile: IPatientProfile }>>('/patient/profile');
    return data.data.profile;
  },

  async updateProfile(updates: Partial<IPatientProfile>): Promise<IPatientProfile> {
    const { data } = await api.put<IApiResponse<{ profile: IPatientProfile }>>('/patient/profile', updates);
    return data.data.profile;
  },

  async recordConsent(): Promise<{ consentGiven: boolean; consentDate: string }> {
    const { data } = await api.post<IApiResponse<{ consentGiven: boolean; consentDate: string }>>(
      '/patient/consent',
      { consentGiven: true },
    );
    return data.data;
  },

  async getDashboard(): Promise<DashboardData> {
    const { data } = await api.get<IApiResponse<{ dashboard: DashboardData }>>('/patient/dashboard');
    return data.data.dashboard;
  },

  async deleteAccount(password: string, reason?: string): Promise<string> {
    const { data } = await api.delete<IApiResponse<null>>('/patient/account', {
      data: { password, reason, confirmation: 'DELETE MY ACCOUNT' },
    });
    return data.message;
  },
};
