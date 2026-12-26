import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageShell } from '../components/PageShell';
import { useWorld } from '../context/WorldContext';

export const NoOptionPage: React.FC = () => {
  const navigate = useNavigate();
  const { content } = useWorld();

  const burstHearts = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        x: (i - 5.5) * 42,
        y: -70 - (i % 4) * 28,
        delay: (i % 5) * 0.14,
        scale: 0.8 + (i % 3) * 0.25,
      })),
    []
  );

  return (
    <PageShell
      variant="hearts"
      backTo="/love-check"
      backLabel="Ask Again"
      className="items-center justify-center px-6 py-10"
    >
      <div className="relative w-full max-w-xl mx-auto text-center">
        {/* Playful rising heart celebration burst */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          {burstHearts.map((h) => (
            <motion.span
              key={h.id}
              initial={{ opacity: 0, x: 0, y: 20, scale: 0.3 }}
              animate={{
                opacity: [0, 0.9, 0],
                x: h.x,
                y: h.y,
                scale: h.scale,
              }}
              transition={{
                duration: 2.8,
                delay: h.delay,
                repeat: Infinity,
                repeatDelay: 1.4,
                ease: 'easeOut',
              }}
              className="absolute text-lg text-[#e4a9a8]"
            >
              ♡
            </motion.span>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.88, rotate: -1.5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative glass-velvet rounded-3xl px-7 py-14 sm:px-12 sm:py-16"
        >
          <motion.h1
            animate={{ rotate: [0, -2, 2, -1, 0] }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold text-champagne-gradient mb-6"
          >
            {content.noPageTitle}
          </motion.h1>

          <p className="font-prose text-lg sm:text-xl text-[#f7e7e2]/92 leading-relaxed max-w-md mx-auto mb-10">
            {content.noPageMessage}
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/choose')}
            className="btn-gold-glow px-9 py-4 rounded-full text-base sm:text-lg font-medium tracking-wide cursor-pointer whitespace-nowrap"
          >
            Okay, I love you ❤️
          </motion.button>
        </motion.div>
      </div>
    </PageShell>
  );
};
