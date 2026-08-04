import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { assessmentService, StartSessionResponse } from './assessmentService';

export const QuestionnaireSessionPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [sessionData, setSessionData] = useState<StartSessionResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadSession() {
      if (!sessionId) return;
      try {
        const data = await assessmentService.getSession(sessionId);
        setSessionData(data);
        if (data.session.status === 'completed') {
          navigate(`/assessment/results/${sessionId}`);
        }
      } catch {
        toast.error('Failed to load session.');
        navigate('/assessment/categories');
      } finally {
        setIsLoading(false);
      }
    }
    loadSession();
  }, [sessionId, navigate]);

  if (isLoading || !sessionData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-surface-500">Loading questionnaire...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = sessionData.questions[currentIndex];
  const progressPct = Math.round(((currentIndex + 1) / sessionData.questions.length) * 100);

  const handleSelectOption = async (optionIndex: number) => {
    if (!currentQuestion || isSubmitting) return;

    // Save answer locally
    const updatedAnswers = { ...answers, [currentQuestion.id]: optionIndex };
    setAnswers(updatedAnswers);

    const isLast = currentIndex === sessionData.questions.length - 1;

    // Auto advance or submit
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      await handleSubmitAll(updatedAnswers);
    }
  };

  const handleSubmitAll = async (finalAnswersMap: Record<string, number>) => {
    if (!sessionId) return;
    setIsSubmitting(true);
    try {
      const payloadAnswers = Object.entries(finalAnswersMap).map(([qId, optIdx]) => ({
        questionId: qId,
        selectedOptionIndex: optIdx,
      }));

      await assessmentService.submitAnswers(sessionId, payloadAnswers, true);
      toast.success('Assessment completed!');
      navigate(`/assessment/results/${sessionId}`);
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to submit assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCurrentAnswered = currentQuestion ? answers[currentQuestion.id] !== undefined : false;

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col justify-between p-4 py-8">
      {/* Header */}
      <div className="max-w-2xl mx-auto w-full space-y-4">
        <div className="flex justify-between items-center text-xs font-semibold text-surface-500">
          <span>{sessionData.questionnaire.abbreviation || sessionData.questionnaire.title}</span>
          <span>Question {currentIndex + 1} of {sessionData.questions.length}</span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-surface-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Question Card */}
      {currentQuestion && (
        <main className="max-w-2xl mx-auto w-full my-auto py-8 space-y-8 animate-fade-in">
          {sessionData.questionnaire.instructions && currentIndex === 0 && (
            <div className="bg-primary-50 border border-primary-200 text-primary-800 p-4 rounded-xl text-xs leading-relaxed">
              💡 <strong>Instructions:</strong> {sessionData.questionnaire.instructions}
            </div>
          )}

          <div className="space-y-2">
            <h2 className="text-xl md:text-2xl font-bold text-surface-900 leading-snug">
              {currentQuestion.text}
            </h2>
            {currentQuestion.helpText && (
              <p className="text-xs text-surface-500">{currentQuestion.helpText}</p>
            )}
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((opt: any, idx: number) => {
              const isSelected = answers[currentQuestion.id] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isSubmitting}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between ${
                    isSelected
                      ? 'border-primary-600 bg-primary-50/50 shadow-sm'
                      : 'border-surface-200 bg-white hover:border-primary-300 hover:bg-surface-50'
                  }`}
                >
                  <span className="text-sm font-medium text-surface-800">{opt.label}</span>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      isSelected ? 'border-primary-600 bg-primary-600 text-white' : 'border-surface-300'
                    }`}
                  >
                    {isSelected && <span className="text-[10px]">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      )}

      {/* Footer Navigation */}
      <div className="max-w-2xl mx-auto w-full flex justify-between items-center pt-4 border-t border-surface-200">
        <button
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0 || isSubmitting}
          className="btn-secondary btn-sm"
        >
          ← Previous
        </button>

        <span className="text-xs text-surface-400">
          {progressPct}% Completed
        </span>

        {currentIndex < sessionData.questions.length - 1 ? (
          <button
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            disabled={!isCurrentAnswered || isSubmitting}
            className="btn-primary btn-sm"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={() => handleSubmitAll(answers)}
            disabled={isSubmitting || !isCurrentAnswered}
            className="btn-primary btn-sm"
          >
            {isSubmitting ? 'Submitting...' : 'Complete & View Results'}
          </button>
        )}
      </div>
    </div>
  );
};
