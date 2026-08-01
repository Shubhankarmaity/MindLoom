import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { assessmentService } from './assessmentService';
import { patientService } from '../patient/patientService';
import { ConsentModal } from '../../components/common/ConsentModal';
import type { IPsychologyCategory, IQuestionnaire } from '@psychoai/shared-types';

export const CategorySelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<IPsychologyCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<IPsychologyCategory | null>(null);
  const [questionnaires, setQuestionnaires] = useState<IQuestionnaire[]>([]);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const cats = await assessmentService.getCategories();
        setCategories(cats);
      } catch {
        toast.error('Failed to load assessment categories.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectCategory = async (category: IPsychologyCategory) => {
    setSelectedCategory(category);
    try {
      // Check consent first
      const profile = await patientService.getProfile();
      if (!profile.consentGiven) {
        setShowConsentModal(true);
        return;
      }

      // Fetch questionnaires for selected category
      const qList = await assessmentService.getQuestionnaires(category.id);
      setQuestionnaires(qList);
    } catch {
      toast.error('Failed to load questionnaire details.');
    }
  };

  const handleStartQuestionnaire = async (questionnaireId: string) => {
    setIsStarting(true);
    try {
      const sessionData = await assessmentService.startSession(questionnaireId);
      toast.success('Assessment session started!');
      navigate(`/assessment/session/${sessionData.session.id}`);
    } catch {
      toast.error('Failed to start session.');
    } finally {
      setIsStarting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <ConsentModal
        isOpen={showConsentModal}
        onConsentSuccess={() => {
          setShowConsentModal(false);
          if (selectedCategory) handleSelectCategory(selectedCategory);
        }}
      />

      {/* Top Navbar */}
      <nav className="bg-white border-b border-surface-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/patient/dashboard" className="text-sm font-medium text-surface-600 hover:text-primary-600">
            ← Back to Dashboard
          </Link>
          <h1 className="text-lg font-bold text-surface-800">Standardized Assessment Center</h1>
          <Link to="/assessment/history" className="text-sm font-medium text-primary-600 hover:underline">
            View History
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="badge badge-primary">Clinical-Grade Questionnaires</span>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-surface-900">
            Select a <span className="text-gradient">Psychological Domain</span>
          </h1>
          <p className="text-sm text-surface-500 leading-relaxed">
            Choose a domain to complete a validated self-report assessment (e.g. PHQ-9, GAD-7, PSS-10). All responses are private and confidential.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleSelectCategory(cat)}
              className={`card cursor-pointer transition-all duration-200 border-2 hover:shadow-lg flex flex-col justify-between ${
                selectedCategory?.id === cat.id ? 'border-primary-500 shadow-md' : 'border-surface-100 hover:border-surface-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat.color || '#6366f1' }}
                  />
                  <span className="badge badge-primary text-[10px] uppercase tracking-wider">
                    {cat.riskLevel} Risk
                  </span>
                </div>

                <h3 className="text-lg font-bold text-surface-800">{cat.name}</h3>
                <p className="text-xs text-surface-500 line-clamp-2 leading-relaxed">
                  {cat.shortDescription || cat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-100 flex items-center justify-between text-xs font-semibold text-primary-600">
                <span>Select &amp; View Scales</span>
                <span>→</span>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Category Modal / Bottom Sheet */}
        {selectedCategory && (
          <div className="fixed inset-0 z-40 bg-surface-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-slide-up">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xs font-semibold uppercase text-primary-600 tracking-wider">
                    Category Selected
                  </span>
                  <h2 className="text-xl font-bold text-surface-800">{selectedCategory.name}</h2>
                </div>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="text-surface-400 hover:text-surface-600 text-lg p-1"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-surface-600 leading-relaxed">
                {selectedCategory.description}
              </p>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-surface-500 tracking-wider">
                  Available Validated Scales
                </h4>

                {questionnaires.length ? (
                  questionnaires.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 bg-surface-50 rounded-xl border border-surface-200 flex justify-between items-center"
                    >
                      <div>
                        <h4 className="font-bold text-sm text-surface-800">{q.abbreviation} — {q.title}</h4>
                        <p className="text-xs text-surface-500 mt-0.5">
                          {q.totalQuestions} questions • ~{q.estimatedMinutes} mins
                        </p>
                      </div>

                      <button
                        onClick={() => handleStartQuestionnaire(q.id)}
                        disabled={isStarting}
                        className="btn-primary btn-sm"
                      >
                        {isStarting ? 'Starting...' : 'Start'}
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-surface-400">Loading questionnaire scales...</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
