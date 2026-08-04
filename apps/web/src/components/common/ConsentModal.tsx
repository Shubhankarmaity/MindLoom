import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { patientService } from '../../features/patient/patientService';

interface ConsentModalProps {
  isOpen: boolean;
  onConsentSuccess: () => void;
}

export const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onConsentSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRead, setHasRead] = useState(false);

  if (!isOpen) return null;

  const handleAgree = async () => {
    if (!hasRead) {
      toast.error('Please check the box to confirm you have read and agree.');
      return;
    }

    setIsSubmitting(true);
    try {
      await patientService.recordConsent();
      toast.success('Informed consent recorded successfully.');
      onConsentSuccess();
    } catch {
      toast.error('Failed to record consent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-100 space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-100 text-primary-600 rounded-xl">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-surface-800">Informed Consent</h2>
            <p className="text-xs text-surface-500">Please review before continuing</p>
          </div>
        </div>

        <div className="bg-surface-50 p-4 rounded-xl text-xs text-surface-600 space-y-2.5 max-h-52 overflow-y-auto leading-relaxed border border-surface-200">
          <p>
            <strong>1. Purpose of Platform:</strong> MindLoom provides AI-assisted psychological self-assessment, standardized score calculations, and structured daily therapeutic exercises.
          </p>
          <p>
            <strong>2. Not a Substitute for Professional Care:</strong> MindLoom is an assistant tool. It does <em>not</em> independently diagnose mental disorders or replace licensed psychologists, psychiatrists, or medical professionals.
          </p>
          <p>
            <strong>3. Emergency Boundaries:</strong> If you are experiencing a crisis, severe distress, or thoughts of self-harm, please contact emergency services (988 Crisis Lifeline) immediately. MindLoom is not an emergency intervention service.
          </p>
          <p>
            <strong>4. Data Privacy:</strong> Your responses and assessment scores are stored securely and privately in accordance with healthcare data protection standards.
          </p>
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={hasRead}
            onChange={(e) => setHasRead(e.target.checked)}
            className="mt-1 rounded border-surface-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
          />
          <span className="text-xs text-surface-700 font-medium leading-normal">
            I confirm that I have read, understood, and agree to the Informed Consent terms above.
          </span>
        </label>

        <button
          onClick={handleAgree}
          disabled={!hasRead || isSubmitting}
          className="btn-primary w-full py-3"
        >
          {isSubmitting ? 'Recording Consent...' : 'I Agree & Continue'}
        </button>
      </div>
    </div>
  );
};
