import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { TopNav } from './TopNav';
import { RomanticAtmosphere } from './RomanticAtmosphere';

interface PageShellProps {
  children: React.ReactNode;
  variant?: 'default' | 'petals' | 'hearts' | 'stars';
  backTo?: string;
  backLabel?: string;
  showHomeLink?: boolean;
  hideNav?: boolean;
  className?: string;
}

export const PageShell: React.FC<PageShellProps> = ({
  children,
  variant = 'default',
  backTo,
  backLabel = 'Back',
  showHomeLink = false,
  hideNav = false,
  className = '',
}) => {
  return (
    <div className="relative min-h-screen flex flex-col">
      <RomanticAtmosphere variant={variant} />
      {!hideNav && <TopNav />}

      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className={`relative z-10 flex-1 flex flex-col ${className}`}
      >
        {(backTo || showHomeLink) && (
          <div className="w-full max-w-5xl mx-auto px-6 pt-6 flex items-center justify-between gap-4">
            {backTo ? (
              <Link
                to={backTo}
                className="inline-flex items-center gap-2 text-sm text-[#e4a9a8]/85 hover:text-[#e6c79c] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{backLabel}</span>
              </Link>
            ) : (
              <span />
            )}

            {showHomeLink && (
              <Link
                to="/choose"
                className="inline-flex items-center gap-2 text-sm text-[#e8d6d0]/70 hover:text-[#e6c79c] transition-colors whitespace-nowrap"
              >
                <Home className="w-4 h-4" />
                <span>Choices</span>
              </Link>
            )}
          </div>
        )}

        {children}
      </motion.main>
    </div>
  );
};
