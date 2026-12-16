import React from 'react';
import { motion } from 'framer-motion';

export const BubbleBackground: React.FC = () => {
  const bubbles = [
    { size: 360, color: 'rgba(99, 102, 241, 0.14)', top: '5%', left: '10%', duration: 20, delay: 0 },
    { size: 420, color: 'rgba(168, 85, 247, 0.14)', top: '45%', left: '65%', duration: 24, delay: 2 },
    { size: 280, color: 'rgba(6, 182, 212, 0.12)', top: '70%', left: '18%', duration: 18, delay: 4 },
    { size: 300, color: 'rgba(16, 185, 129, 0.10)', top: '25%', left: '80%', duration: 22, delay: 1 },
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
            filter: 'blur(70px)',
            top: b.top,
            left: b.left,
          }}
          animate={{
            x: [0, 45, -35, 0],
            y: [0, -55, 35, 0],
            scale: [1, 1.18, 0.88, 1],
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
