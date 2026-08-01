import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import { patientService, DashboardData } from './patientService';

export const PatientDashboardPage: React.FC = () => {
  const { user, logout } = useAuthStore();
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="flex items-center gap-2">
            <span className="text-2xl font-display font-bold text-gradient">PsychoAI</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/patient/profile"
              className="text-sm font-medium text-surface-600 hover:text-primary-600 transition-colors"
            >
              Profile Settings
            </Link>
            <div className="h-4 w-px bg-surface-200" />
            <button onClick={logout} className="btn-secondary btn-sm">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-2xl p-8 shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-200">
              Patient Portal
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-1">
              {data?.greeting || `Hello, ${user?.firstName}`} 👋
            </h1>
            <p className="text-primary-100 text-sm mt-2 max-w-xl">
              Welcome back. Take a moment to check your daily activities or explore your assessment options.
            </p>
          </div>
          <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-white/5 rounded-l-full pointer-events-none" />
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/ai/chat"
            className="card group hover:border-primary-300 transition-all flex items-center gap-4"
          >
            <div className="p-3 bg-primary-100 text-primary-600 rounded-xl group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-surface-800 group-hover:text-primary-600 transition-colors">
                AI Psychologist Chat
              </h3>
              <p className="text-xs text-surface-500">Explore symptoms in conversation</p>
            </div>
          </Link>

          <Link
            to="/assessment/categories"
            className="card group hover:border-primary-300 transition-all flex items-center gap-4"
          >
            <div className="p-3 bg-amber-100 text-amber-600 rounded-xl group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-surface-800 group-hover:text-amber-600 transition-colors">
                Take Assessment
              </h3>
              <p className="text-xs text-surface-500">Standardized questionnaires</p>
            </div>
          </Link>

          <Link
            to="/progress"
            className="card group hover:border-primary-300 transition-all flex items-center gap-4"
          >
            <div className="p-3 bg-accent-100 text-accent-600 rounded-xl group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-surface-800 group-hover:text-accent-600 transition-colors">
                View Progress
              </h3>
              <p className="text-xs text-surface-500">Track scores &amp; compliance</p>
            </div>
          </Link>
        </div>

        {/* Dashboard Grid: Active Plan & Recent Result */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Therapy Plan Card */}
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-surface-800">Active Therapy Plan</h2>
              <span className="badge badge-primary">Active</span>
            </div>

            {data?.activeTherapyPlan ? (
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-primary-700">
                  {data.activeTherapyPlan.title}
                </h3>
                <p className="text-xs text-surface-500">
                  Category: {data.activeTherapyPlan.category}
                </p>
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span>Compliance</span>
                    <span>{data.activeTherapyPlan.compliance}%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 transition-all duration-500"
                      style={{ width: `${data.activeTherapyPlan.compliance}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-surface-600 pt-1">
                  <span>🔥 Current Streak:</span>
                  <span className="font-bold text-amber-600">{data.activeTherapyPlan.currentStreak} days</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 bg-surface-50 rounded-xl border border-dashed border-surface-200">
                <p className="text-sm text-surface-500 mb-3">No active therapy plan yet.</p>
                <Link to="/assessment/categories" className="btn-primary btn-sm">
                  Complete Assessment First
                </Link>
              </div>
            )}
          </div>

          {/* Latest Assessment Result Card */}
          <div className="card space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-surface-800">Latest Assessment</h2>
              {data?.latestAssessment && (
                <span
                  className="badge"
                  style={{
                    backgroundColor: `${data.latestAssessment.severityColor}20`,
                    color: data.latestAssessment.severityColor,
                  }}
                >
                  {data.latestAssessment.severity}
                </span>
              )}
            </div>

            {data?.latestAssessment ? (
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-base font-semibold text-surface-800">
                      {data.latestAssessment.questionnaire}
                    </h3>
                    <p className="text-xs text-surface-500">{data.latestAssessment.category}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-surface-900">
                      {data.latestAssessment.score}
                    </span>
                    <span className="text-xs text-surface-400"> / {data.latestAssessment.maxScore}</span>
                  </div>
                </div>

                <div className="text-xs text-surface-400 pt-2 border-t border-surface-100 flex justify-between">
                  <span>Assessed on {new Date(data.latestAssessment.date).toLocaleDateString()}</span>
                  {data.latestAssessment.trend && (
                    <span className="font-medium capitalize text-primary-600">
                      Trend: {data.latestAssessment.trend}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 bg-surface-50 rounded-xl border border-dashed border-surface-200">
                <p className="text-sm text-surface-500 mb-3">No assessments completed yet.</p>
                <Link to="/assessment/categories" className="btn-primary btn-sm">
                  Take Your First Assessment
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Today's Activities Section */}
        <div className="card space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-surface-800">Today's Activities</h2>
              <p className="text-xs text-surface-500">
                {data?.todayActivities.completed || 0} of {data?.todayActivities.total || 0} completed
              </p>
            </div>
          </div>

          {data?.todayActivities.activities.length ? (
            <div className="space-y-3">
              {data.todayActivities.activities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-surface-50 border border-surface-200"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full ${act.status === 'completed' ? 'bg-green-500' : 'bg-amber-400'}`} />
                    <div>
                      <h4 className="font-semibold text-sm text-surface-800">{act.title}</h4>
                      <p className="text-xs text-surface-400 capitalize">{act.type} • {act.estimatedMinutes} min</p>
                    </div>
                  </div>
                  <span className={`badge ${act.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                    {act.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-surface-400 text-sm">
              No therapy activities scheduled for today.
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
