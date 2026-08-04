import React from 'react';
import { motion } from 'framer-motion';

export const BubbleBackground: React.FC = () => {
  const bubbles = [
    { size: 280, color: 'rgba(99, 102, 241, 0.12)', top: '10%', left: '15%', duration: 18, delay: 0 },
    { size: 340, color: 'rgba(168, 85, 247, 0.12)', top: '50%', left: '70%', duration: 22, delay: 2 },
    { size: 220, color: 'rgba(16, 185, 129, 0.10)', top: '75%', left: '25%', duration: 16, delay: 4 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {bubbles.map((b, idx) => (
        <motion.div
          key={idx}
          style={{
            position: 'absolute',
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            backgroundColor: b.color,
            filter: 'blur(60px)',
            top: b.top,
            left: b.left,
          }}
          animate={{
            x: [0, 40, -30, 0],
            y: [0, -50, 30, 0],
            scale: [1, 1.15, 0.9, 1],
          }}
          transition={{
            duration: b.duration,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
            delay: b.delay,
          }}
        />
      ))}
    </div>
  );
};
