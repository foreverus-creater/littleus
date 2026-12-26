import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageShell } from '../components/PageShell';
import { useWorld } from '../context/WorldContext';

const FRIENDSHIP_IMG = '/src/assets/images/letter_friendship_1797948790681.jpg';
const COUPLE_IMG = '/src/assets/images/letter_couple_envelope_1797948790373.jpg';

export const RelationshipPage: React.FC = () => {
  const navigate = useNavigate();
  const { content } = useWorld();

  return (
    <PageShell
      variant="petals"
      backTo="/love-check"
      backLabel="Back"
      className="px-6 py-10 md:py-14"
    >
      <div className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-12 md:mb-14">
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-champagne-gradient mb-3">
            {content.chooseHeading}
          </h1>
          <p className="font-prose italic text-lg sm:text-xl text-[#ecd9d3]/85">
            {content.chooseSubtitle}
          </p>
        </div>

        {/* Two side-by-side glassmorphic cards on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Card 1: Best Friend */}
          <motion.article
            whileHover={{ y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="glass-velvet group rounded-3xl overflow-hidden flex flex-col border border-[#e6c79c]/22 hover:border-[#e6c79c]/55 transition-colors"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#16080d]">
              <img
                src={FRIENDSHIP_IMG}
                alt="Handwritten friendship letter tied with champagne gold ribbon"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14070c] via-[#14070c]/20 to-transparent" />
            </div>

            <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between text-center">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-wide text-[#f7e7d8] mb-3">
                  BEST FRIEND 🫂
                </h2>
                <p className="font-prose text-[15.5px] text-[#e8d5cf]/82 leading-relaxed mb-8">
                  Partners in crime, endless talks, silly fights and unlimited memories.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => navigate('/best-friend')}
                  className="btn-champagne-outline w-full sm:w-auto px-9 py-3.5 rounded-full text-sm sm:text-base font-medium tracking-wide cursor-pointer whitespace-nowrap"
                >
                  Best Friends
                </button>
              </div>
            </div>
          </motion.article>

          {/* Card 2: Couple */}
          <motion.article
            whileHover={{ y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="glass-velvet group rounded-3xl overflow-hidden flex flex-col border border-[#e4a9a8]/28 hover:border-[#e6c79c]/70 transition-colors"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#16080d]">
              <img
                src={COUPLE_IMG}
                alt="Burgundy linen love letter sealed with a rose gold wax heart seal"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14070c] via-[#14070c]/20 to-transparent" />
            </div>

            <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between text-center">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-wide text-[#f7d8dc] mb-3">
                  COUPLE 💗
                </h2>
                <p className="font-prose text-[15.5px] text-[#e8d5cf]/82 leading-relaxed mb-8">
                  Two hearts, one beautiful story, and countless memories waiting to happen.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => navigate('/couple')}
                  className="btn-gold-glow w-full sm:w-auto px-10 py-3.5 rounded-full text-sm sm:text-base font-medium tracking-wide cursor-pointer whitespace-nowrap"
                >
                  My Love
                </button>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </PageShell>
  );
};
