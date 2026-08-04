import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface FlipCardProps {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  isSelected?: boolean;
  onSelect: () => void;
}

export const FlipCard: React.FC<FlipCardProps> = ({
  name,
  description,
  icon = '🧠',
  isSelected = false,
  onSelect,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      style={{ perspective: '1000px', width: '100%', height: '220px', cursor: 'pointer' }}
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onClick={onSelect}
    >
      <motion.div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
        }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      >
        {/* FRONT FACE */}
        <div
          className="card-minimal"
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: isSelected ? '#6366f1' : 'var(--border-color)',
            backgroundColor: isSelected ? 'var(--bg-subcard)' : 'var(--bg-card)',
            boxShadow: isSelected ? '0 0 16px rgba(99, 102, 241, 0.3)' : undefined,
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '2rem' }}>{icon}</span>
              {isSelected && <span className="badge-minimal badge-indigo">Active</span>}
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 6px 0' }}>{name}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {description || 'Clinical psychological screening instrument.'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>Hover to Flip 🔄</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2-3 mins</span>
          </div>
        </div>

        {/* BACK FACE */}
        <div
          className="card-minimal"
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: '#6366f1',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15))',
          }}
        >
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Clinical Details
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-main)', lineHeight: 1.4, margin: 0 }}>
              {description || 'Standardized evaluation metrics for evidence-based severity scoring and trend tracking.'}
            </p>
          </div>
          <button
            className="btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            style={{ width: '100%', height: '36px', fontSize: '0.825rem' }}
          >
            {isSelected ? 'Selected ✓' : 'Select Category →'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
