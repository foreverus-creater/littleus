import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, PenLine } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { LetterRenderer } from '../components/LetterRenderer';
import { useWorld } from '../context/WorldContext';

const FRIENDSHIP_IMG = '/src/assets/images/letter_friendship_1797948790681.jpg';

export const BestFriendPage: React.FC = () => {
  const navigate = useNavigate();
  const { content, contentLoading, isOwner } = useWorld();

  return (
    <PageShell
      variant="hearts"
      backTo="/choose"
      backLabel="Back to Choices"
      showHomeLink
      className="px-6 py-8 md:py-12"
    >
      <div className="w-full max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-champagne-gradient leading-tight mb-4">
            {content.bestFriendHeading}
          </h1>
          <p className="font-prose italic text-base sm:text-lg text-[#edd9d3]/82 max-w-xl mx-auto leading-relaxed">
            {content.bestFriendSubtitle}
          </p>
        </div>

        {/* Letter card */}
        <article className="glass-letter rounded-3xl overflow-hidden">
          <div className="relative h-52 sm:h-64 overflow-hidden bg-[#15080d]">
            <img
              src={FRIENDSHIP_IMG}
              alt="Ivory cotton envelope tied with champagne silk ribbon"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#190a10] via-[#190a10]/35 to-transparent" />
          </div>

          <div className="px-7 py-9 sm:px-14 sm:py-12">
            {contentLoading ? (
              <p className="text-center text-[#e6c79c]/75 py-10">Unfolding your letter...</p>
            ) : (
              <LetterRenderer text={content.bestFriendLetter} accent="champagne" />
            )}

            <div className="mt-10 pt-7 border-t border-[#e6c79c]/16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="font-display italic text-2xl text-[#e6c79c]">
                {content.signatureLine}
              </p>
              <Heart className="w-5 h-5 text-[#e4a9a8]/80 fill-[#9f1239]/40 hidden sm:block" />
            </div>

            {isOwner && (
              <div className="mt-6 pt-5 border-t border-[#e6c79c]/10 flex justify-end">
                <Link
                  to="/studio"
                  className="inline-flex items-center gap-2 text-xs text-[#e6c79c]/80 hover:text-[#e6c79c] transition-colors"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>Edit this letter in Owner Studio</span>
                </Link>
              </div>
            )}
          </div>
        </article>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => navigate('/closing/best-friend')}
            className="btn-gold-glow px-9 py-4 rounded-full text-base font-medium tracking-wide cursor-pointer whitespace-nowrap"
          >
            Read One More Thing ❤️
          </button>
        </div>
      </div>
    </PageShell>
  );
};
