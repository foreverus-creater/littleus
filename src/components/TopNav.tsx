import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Volume2, VolumeX, Lock } from 'lucide-react';
import { useWorld } from '../context/WorldContext';

export const TopNav: React.FC = () => {
  const { isUnlocked, musicPlaying, toggleMusic, lockWorld } = useWorld();
  const location = useLocation();
  const navigate = useNavigate();

  const isStudio = location.pathname.startsWith('/studio');

  const linkClass = (path: string) =>
    `text-sm transition-colors duration-200 whitespace-nowrap shrink-0 pb-0.5 ${
      location.pathname === path
        ? 'text-[#e6c79c] border-b border-[#e6c79c]/60'
        : 'text-[#e8d6d0]/75 hover:text-[#f9ece7]'
    }`;

  return (
    <header className="relative z-20 w-full px-6 md:px-10 py-5 flex items-center justify-between gap-8 border-b border-[#e6c79c]/10 bg-[#090507]/35 backdrop-blur-md">
      {/* Zone 1: Single-line Brand Wordmark */}
      <Link
        to={isUnlocked ? '/choose' : '/'}
        className="font-display text-xl md:text-2xl font-medium tracking-wide text-[#f8e7d8] hover:text-[#e6c79c] transition-colors whitespace-nowrap shrink-0"
      >
        A Little World of Us
      </Link>

      {/* Zone 2: Concise single-line navigation links */}
      <nav className="hidden md:flex items-center gap-7">
        {isUnlocked ? (
          <>
            <Link to="/love-check" className={linkClass('/love-check')}>
              Entrance
            </Link>
            <Link to="/choose" className={linkClass('/choose')}>
              Choices
            </Link>
            <Link to="/best-friend" className={linkClass('/best-friend')}>
              Best Friend
            </Link>
            <Link to="/couple" className={linkClass('/couple')}>
              Couple
            </Link>
            <Link to="/studio" className={linkClass('/studio')}>
              Owner Studio
            </Link>
          </>
        ) : (
          <>
            <Link to="/" className={linkClass('/')}>
              Secret Gate
            </Link>
            <Link to="/studio" className={linkClass('/studio')}>
              Owner Studio
            </Link>
          </>
        )}
      </nav>

      {/* Zone 3: Primary utility action (Music play/pause + quiet lock when unlocked) */}
      <div className="flex items-center gap-3 shrink-0">
        {isUnlocked && !isStudio && (
          <button
            type="button"
            onClick={async () => {
              await lockWorld();
              navigate('/');
            }}
            aria-label="Lock private world"
            title="Lock private world"
            className="p-2.5 rounded-full text-[#e4a9a8]/80 hover:text-[#f8efea] hover:bg-[#360d1b]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lock className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => void toggleMusic()}
          aria-pressed={musicPlaying}
          aria-label={musicPlaying ? 'Pause soft music' : 'Play soft music'}
          className="btn-champagne-outline px-4 py-2 rounded-full text-xs md:text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          {musicPlaying ? (
            <Volume2 className="w-4 h-4 text-[#e6c79c]" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#e4a9a8]" />
          )}
          <span>{musicPlaying ? 'Pause Music' : 'Play Music'}</span>
        </button>
      </div>
    </header>
  );
};
