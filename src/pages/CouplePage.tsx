import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MailOpen, PenLine } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { LetterRenderer } from '../components/LetterRenderer';
import { useWorld } from '../context/WorldContext';

const COUPLE_IMG = '/src/assets/images/letter_couple_envelope_1797948790373.jpg';

export const CouplePage: React.FC = () => {
  const navigate = useNavigate();
  const { content, contentLoading, isOwner } = useWorld();
  const [envelopeOpened, setEnvelopeOpened] = useState(false);

  return (
    <PageShell
      variant="petals"
      backTo="/choose"
      backLabel="Back to Choices"
      showHomeLink
      className="px-6 py-8 md:py-12"
    >
      <div className="w-full max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-champagne-gradient leading-tight mb-4">
            {content.coupleHeading}
          </h1>
          <p className="font-prose italic text-base sm:text-lg text-[#edd9d3]/82 max-w-xl mx-auto leading-relaxed">
            {content.coupleSubtitle}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!envelopeOpened ? (
            <motion.div
              key="envelope-closed"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="glass-letter rounded-3xl overflow-hidden text-center"
            >
              <div className="relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-[#16070c]">
                <img
                  src={COUPLE_IMG}
                  alt="Burgundy velvet love letter sealed with a rose gold wax heart seal"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16070c] via-[#16070c]/20 to-transparent" />
              </div>

              <div className="px-7 py-10 sm:px-12 sm:py-12">
                <p className="font-display italic text-2xl sm:text-3xl text-[#f4cad0] mb-3">
                  A sealed letter, written only for you
                </p>
                <p className="text-sm sm:text-base text-[#e6d2cc]/78 max-w-md mx-auto mb-8 leading-relaxed">
                  Break the wax seal whenever you are ready to read what is in my heart.
                </p>

                <button
                  type="button"
                  onClick={() => setEnvelopeOpened(true)}
                  className="btn-gold-glow inline-flex items-center gap-2.5 px-9 py-4 rounded-full text-base font-medium tracking-wide cursor-pointer whitespace-nowrap"
                >
                  <MailOpen className="w-4 h-4 text-[#e6c79c]" />
                  <span>Open My Love Letter</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.article
              key="envelope-opened"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="glass-letter rounded-3xl overflow-hidden"
            >
              <div className="relative h-48 sm:h-56 overflow-hidden bg-[#15080d]">
                <img
                  src={COUPLE_IMG}
                  alt="Burgundy love letter with crimson rose petals"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#190a10] via-[#190a10]/40 to-transparent" />
              </div>

              <div className="px-7 py-9 sm:px-14 sm:py-12">
                {contentLoading ? (
                  <p className="text-center text-[#e4a9a8]/80 py-10">Opening your love letter...</p>
                ) : (
                  <LetterRenderer text={content.coupleLetter} accent="rose" />
                )}

                <div className="mt-10 pt-7 border-t border-[#e4a9a8]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <p className="font-display italic text-2xl text-[#f4cad0]">
                    {content.signatureLine}
                  </p>
                  <Heart className="w-5 h-5 text-[#e4a9a8] fill-[#9f1239]/55 hidden sm:block" />
                </div>

                <div className="mt-6 pt-5 border-t border-[#e6c79c]/10 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setEnvelopeOpened(false)}
                    className="text-xs text-[#e8d5cf]/65 hover:text-[#e6c79c] transition-colors cursor-pointer"
                  >
                    Seal envelope again
                  </button>
                  {isOwner && (
                    <Link
                      to="/studio"
                      className="inline-flex items-center gap-2 text-xs text-[#e6c79c]/80 hover:text-[#e6c79c] transition-colors"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Edit this letter in Owner Studio</span>
                    </Link>
                  )}
                </div>
              </div>
            </motion.article>
          )}
        </AnimatePresence>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => navigate('/closing/couple')}
            className="btn-gold-glow px-9 py-4 rounded-full text-base font-medium tracking-wide cursor-pointer whitespace-nowrap"
          >
            One Last Surprise 💌
          </button>
        </div>
      </div>
    </PageShell>
  );
};
