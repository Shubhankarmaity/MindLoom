import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { assessmentService } from './assessmentService';
import { patientService } from '../patient/patientService';
import { ConsentModal } from '../../components/common/ConsentModal';
import { Navbar } from '../../components/common/Navbar';
import { FlipCard } from '../../components/common/FlipCard';
import type { IPsychologyCategory, IQuestionnaire } from '@mindloom/shared-types';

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
      const profile = await patientService.getProfile();
      if (!profile.consentGiven) {
        setShowConsentModal(true);
        return;
      }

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
        <main style={{ flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ width: '100%', height: '120px', backgroundColor: 'var(--bg-card)', borderRadius: '18px', marginBottom: '24px', animation: 'pulse 1.5s infinite' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
            <div style={{ height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
            <div style={{ height: '140px', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column' }}>
      <ConsentModal
        isOpen={showConsentModal}
        onConsentSuccess={() => {
          setShowConsentModal(false);
          if (selectedCategory) handleSelectCategory(selectedCategory);
        }}
      />

      <Navbar />

      <main style={{ flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '40px 24px 80px 24px' }}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Header */}
          <motion.div variants={itemVariants} style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
            <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px' }}>
              Standardized Clinical Instruments
            </span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', margin: '8px 0 12px 0', letterSpacing: '-0.02em' }}>
              Psychological Screening Center
            </h1>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Hover over cards to view details, then select a category to launch standardized assessments.
            </p>
          </motion.div>

          {/* Interactive Flip Cards Grid */}
          <motion.div variants={itemVariants} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {categories.map((cat) => (
              <FlipCard
                key={cat.id}
                id={cat.id}
                name={cat.name}
                description={cat.description}
                icon="🧠"
                isSelected={selectedCategory?.id === cat.id}
                onSelect={() => handleSelectCategory(cat)}
              />
            ))}
          </motion.div>

          {/* Selected Category Questionnaires */}
          {selectedCategory && questionnaires.length > 0 && (
            <motion.div variants={itemVariants} className="card-minimal" style={{ border: '1px solid #6366f1' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '16px' }}>
                Available Questionnaires for {selectedCategory.name}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {questionnaires.map((q) => (
                  <div
                    key={q.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--bg-subcard)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 4px 0' }}>{q.title}</h4>
                      <span className="badge-minimal badge-indigo">{(q as any).code || 'CLINICAL'}</span>
                    </div>
                    <button
                      onClick={() => handleStartQuestionnaire(q.id)}
                      disabled={isStarting}
                      className="btn-primary"
                      style={{ height: '38px', padding: '0 18px' }}
                    >
                      {isStarting ? 'Starting...' : 'Start Assessment →'}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        </motion.div>
      </main>
    </div>
  );
};
