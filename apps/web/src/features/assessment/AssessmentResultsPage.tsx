import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { assessmentService, AssessmentResultData } from './assessmentService';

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

  if (isLoading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Calculating score &amp; severity...</p>
        </div>
      </div>
    );
  }

  const { result, severityScale } = data;

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="text-sm font-medium text-surface-600 hover:text-primary-600">
            ← Back to Dashboard
          </Link>
          <h1 className="text-lg font-bold text-surface-800">Assessment Result</h1>
          <Link to="/assessment/history" className="text-sm font-medium text-primary-600 hover:underline">
            View History
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
        {/* Score & Severity Banner */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-surface-200 text-center space-y-4">
          <span className="badge badge-primary">{result.questionnaire.category}</span>

          <h1 className="text-3xl font-display font-bold text-surface-900">
            {result.questionnaire.title}
          </h1>

          <div className="flex justify-center items-baseline gap-1 py-2">
            <span className="text-5xl font-extrabold text-surface-900">{result.scores.totalScore}</span>
            <span className="text-xl text-surface-400 font-medium">/ {result.scores.maxPossibleScore}</span>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold"
            style={{
              backgroundColor: `${result.severity.color || '#f59e0b'}20`,
              color: result.severity.color || '#f59e0b',
            }}
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: result.severity.color || '#f59e0b' }} />
            {result.severity.label}
          </div>

          {result.changeFromPrevious && (
            <p className="text-xs font-medium text-surface-500">
              Score Trend: <strong className="capitalize text-primary-600">{result.changeFromPrevious.trend}</strong> ({result.changeFromPrevious.scoreDelta > 0 ? '+' : ''}{result.changeFromPrevious.scoreDelta} points vs previous)
            </p>
          )}
        </div>

        {/* Severity Scale Visualization */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-surface-200 space-y-3">
          <h3 className="text-sm font-bold text-surface-700 uppercase tracking-wider">Severity Scale</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {severityScale.map((scale, idx) => {
              const isCurrent = scale.label.toLowerCase() === result.severity.label.toLowerCase();
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    isCurrent
                      ? 'border-primary-500 bg-primary-50/50 shadow-xs ring-2 ring-primary-500/20'
                      : 'border-surface-200 bg-surface-50 opacity-60'
                  }`}
                >
                  <span className="text-xs font-semibold block text-surface-800">{scale.label}</span>
                  <span className="text-[10px] text-surface-500 font-mono mt-0.5 block">
                    {scale.min}–{scale.max} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interpretation & Recommendation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card space-y-3">
            <h3 className="text-base font-bold text-surface-800 flex items-center gap-2">
              <span>📋</span> Clinical Interpretation
            </h3>
            <p className="text-xs text-surface-600 leading-relaxed">
              {result.interpretation}
            </p>
          </div>

          <div className="card space-y-3">
            <h3 className="text-base font-bold text-surface-800 flex items-center gap-2">
              <span>💡</span> Recommended Action
            </h3>
            <p className="text-xs text-surface-600 leading-relaxed">
              {result.recommendation || 'Engage in daily mindfulness and cognitive exercises.'}
            </p>
          </div>
        </div>

        {/* Professional Care Notice if required */}
        {result.requiresProfessionalReferral && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900 space-y-2">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <span>⚠️</span> Professional Consultation Recommended
            </h4>
            <p className="text-xs leading-relaxed text-amber-800">
              Your assessment score indicates moderate-to-severe symptoms. While PsychoAI provides structured daily exercises, we strongly recommend consulting a licensed psychologist or medical doctor for formal clinical support.
            </p>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link to="/patient/dashboard" className="btn-primary btn-lg">
            Return to Dashboard
          </Link>
          <Link to="/assessment/categories" className="btn-secondary btn-lg">
            Take Another Assessment
          </Link>
        </div>
      </main>
    </div>
  );
};
