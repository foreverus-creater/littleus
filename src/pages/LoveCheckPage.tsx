import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useWorld } from '../context/WorldContext';

export const LoveCheckPage: React.FC = () => {
  const navigate = useNavigate();
  const { content } = useWorld();

  return (
    <PageShell variant="hearts" className="items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="glass-velvet rounded-3xl px-7 py-14 sm:px-14 sm:py-16"
        >
          <div className="mx-auto mb-7 w-14 h-14 rounded-full bg-[#360d1b]/80 border border-[#e6c79c]/25 flex items-center justify-center">
            <Heart className="w-6 h-6 text-[#e4a9a8] fill-[#9f1239]/55" />
          </div>

          <p className="font-display italic text-2xl sm:text-3xl text-[#e6c79c]/90 mb-4">
            {content.loveCheckHeading}
          </p>

          <h1 className="font-display font-['Cormorant_Garamond'] text-4xl sm:text-5xl md:text-6xl font-medium text-[#fdf4ee] leading-tight mb-12">
            {content.loveCheckQuestion}
          </h1>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/choose')}
              className="btn-gold-glow w-full sm:w-48 py-4 px-8 rounded-full text-lg font-medium tracking-wide cursor-pointer whitespace-nowrap"
            >
              YES ❤️
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, rotate: [-1, 1.5, 0] }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/oh-really')}
              className="btn-champagne-outline w-full sm:w-48 py-4 px-8 rounded-full text-lg font-medium tracking-wide cursor-pointer whitespace-nowrap"
            >
              NO 🙈
            </motion.button>
          </div>
        </motion.div>
      </div>
    </PageShell>
  );
};
