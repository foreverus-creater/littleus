import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Home } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { LetterRenderer } from '../components/LetterRenderer';
import { useWorld } from '../context/WorldContext';

const STARLIGHT_IMG = '/src/assets/images/closing_starlight_1797948790896.jpg';

export const ClosingPage: React.FC = () => {
  const { branch } = useParams<{ branch: string }>();
  const navigate = useNavigate();
  const { content, lockWorld } = useWorld();
  const [heartsSent, setHeartsSent] = useState(0);
  const [bursts, setBursts] = useState<number[]>([]);

  const isCouple = branch !== 'best-friend';
  const heading = isCouple ? content.coupleClosingHeading : content.bestFriendClosingHeading;
  const message = isCouple ? content.coupleClosingMessage : content.bestFriendClosingMessage;
  const otherPath = isCouple ? '/best-friend' : '/couple';
  const otherLabel = isCouple ? 'Read the Best Friend Letter' : 'Read the Couple Love Letter';

  const handleSendHeart = () => {
    const id = Date.now();
    setHeartsSent((n) => n + 1);
    setBursts((prev) => [...prev.slice(-5), id]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item !== id));
    }, 1800);
  };

  return (
    <PageShell
      variant="stars"
      backTo={isCouple ? '/couple' : '/best-friend'}
      backLabel={isCouple ? 'Back to Love Letter' : 'Back to Friendship Letter'}
      showHomeLink
      className="relative px-6 py-10 md:py-16 justify-center"
    >
      {/* Ambient starlight layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={STARLIGHT_IMG}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-38"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,5,7,0.72) 0%, rgba(16,6,11,0.55) 50%, rgba(9,5,7,0.92) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="glass-letter rounded-3xl px-7 py-12 sm:px-14 sm:py-16"
        >
          <div className="relative mx-auto mb-6 w-14 h-14 flex items-center justify-center">
            <Heart className="w-7 h-7 text-[#e4a9a8] fill-[#9f1239]/55" />
            <AnimatePresence>
              {bursts.map((id) => (
                <motion.span
                  key={id}
                  initial={{ opacity: 0.95, y: 0, scale: 0.8 }}
                  animate={{ opacity: 0, y: -72, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="absolute text-xl text-[#f4cad0] pointer-events-none"
                >
                  ❤️
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-medium text-champagne-gradient leading-tight mb-8">
            {heading}
          </h1>

          <div className="text-left max-w-xl mx-auto mb-10">
            <LetterRenderer text={message} accent={isCouple ? 'rose' : 'champagne'} />
          </div>

          <p className="font-display italic text-2xl sm:text-3xl text-[#e6c79c] mb-10">
            {content.signatureLine}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleSendHeart}
              className="btn-gold-glow w-full sm:w-auto px-8 py-3.5 rounded-full text-sm sm:text-base font-medium cursor-pointer whitespace-nowrap"
            >
              {heartsSent === 0
                ? 'Send a Heart Back ♡'
                : `Heart Sent (${heartsSent}) ♡`}
            </button>

            <button
              type="button"
              onClick={() => navigate(otherPath)}
              className="btn-champagne-outline w-full sm:w-auto px-7 py-3.5 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              {otherLabel}
            </button>
          </div>

          <div className="mt-9 pt-6 border-t border-[#e6c79c]/14 flex flex-wrap items-center justify-center gap-6 text-xs text-[#e8d5cf]/70">
            <button
              type="button"
              onClick={() => navigate('/choose')}
              className="inline-flex items-center gap-1.5 hover:text-[#e6c79c] transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Return to Choices</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await lockWorld();
                navigate('/');
              }}
              className="hover:text-[#e6c79c] transition-colors cursor-pointer"
            >
              Lock Our World
            </button>
          </div>
        </motion.div>
      </div>
    </PageShell>
  );
};
