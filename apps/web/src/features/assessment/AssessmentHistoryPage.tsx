import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { assessmentService, AssessmentHistoryItem } from './assessmentService';

export const AssessmentHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<AssessmentHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await assessmentService.getHistory();
        setHistory(data);
      } catch {
        toast.error('Failed to load assessment history.');
      } finally {
        setIsLoading(false);
      }
    }
    loadHistory();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="text-sm font-medium text-surface-600 hover:text-primary-600">
            ← Back to Dashboard
          </Link>
          <h1 className="text-lg font-bold text-surface-800">Assessment History</h1>
          <Link to="/assessment/categories" className="btn-primary btn-sm">
            + New Assessment
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
        {history.length ? (
          <div className="bg-white rounded-2xl shadow-sm border border-surface-200 overflow-hidden">
            <div className="p-6 border-b border-surface-200 flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-surface-800">Completed Assessments</h2>
                <p className="text-xs text-surface-500">Total {history.length} records</p>
              </div>
            </div>

            <div className="divide-y divide-surface-100">
              {history.map((item) => (
                <div key={item.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-50/50 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-surface-800 text-base">{item.questionnaire}</h3>
                      <span className="text-xs text-surface-400">• {item.category}</span>
                    </div>
                    <p className="text-xs text-surface-500">
                      Completed on {new Date(item.completedAt).toLocaleDateString()} at {new Date(item.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="flex items-baseline gap-1 justify-end">
                        <span className="text-xl font-bold text-surface-900">{item.totalScore}</span>
                        <span className="text-xs text-surface-400">/ {item.maxScore}</span>
                      </div>
                      <span
                        className="badge text-[10px] font-bold"
                        style={{
                          backgroundColor: `${item.severityColor || '#6366f1'}20`,
                          color: item.severityColor || '#6366f1',
                        }}
                      >
                        {item.severity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-surface-200 space-y-4">
            <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto text-xl">
              📋
            </div>
            <h2 className="text-lg font-bold text-surface-800">No Assessment History Yet</h2>
            <p className="text-xs text-surface-500 max-w-sm mx-auto">
              You haven't completed any standardized assessments yet. Choose a domain to take your baseline assessment.
            </p>
            <Link to="/assessment/categories" className="btn-primary inline-block">
              Take First Assessment
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};
