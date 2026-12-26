import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Heart, KeyRound, Lock, Volume2, VolumeX } from 'lucide-react';
import { useWorld } from '../context/WorldContext';
import { RomanticAtmosphere } from '../components/RomanticAtmosphere';

const HERO_IMAGE = '/src/assets/images/hero_secret_gate_1797948788970.jpg';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    accessStatus,
    unlockWithCode,
    setupAccessCode,
    musicPlaying,
    toggleMusic,
  } = useWorld();

  const [code, setCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [setupMode, setSetupMode] = useState(false);

  const inFirstRunSetup = !accessStatus.loading && (!accessStatus.configured || setupMode);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setErrorMsg("Oops! That's not our secret code, try again, my love.");
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    const result = await unlockWithCode(code);
    setSubmitting(false);

    if (result.ok) {
      navigate('/love-check');
      return;
    }

    if (result.needsSetup) {
      setSetupMode(true);
      setErrorMsg(null);
      return;
    }

    setErrorMsg(result.error || "Oops! That's not our secret code, try again, my love.");
    setShakeKey((k) => k + 1);
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    const result = await setupAccessCode(code, confirmCode);
    setSubmitting(false);

    if (result.ok) {
      navigate('/love-check');
      return;
    }
    setErrorMsg(result.error || 'Could not configure the secret code.');
    setShakeKey((k) => k + 1);
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#090507]">
      {/* Atmospheric photographic backdrop with measured dark scrim */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={HERO_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% 48%, rgba(28, 7, 15, 0.42) 0%, rgba(9, 5, 7, 0.88) 78%, #090507 100%)',
          }}
        />
      </div>

      <RomanticAtmosphere variant="petals" />

      {/* Quiet minimal entrance bar */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-10 py-6">
        <span className="font-display text-lg tracking-wide text-[#e6c79c]/85 whitespace-nowrap">
          Private Entrance
        </span>
        <button
          type="button"
          onClick={() => void toggleMusic()}
          aria-pressed={musicPlaying}
          className="btn-champagne-outline px-4 py-2 rounded-full text-xs md:text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          {musicPlaying ? (
            <Volume2 className="w-4 h-4 text-[#e6c79c]" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#e4a9a8]" />
          )}
          <span>{musicPlaying ? 'Pause Music' : 'Play Music'}</span>
        </button>
      </header>

      {/* Center focal anchor */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg text-center"
        >
          {/* Subtle animated heart emblem */}
          <div className="relative mx-auto mb-6 w-16 h-16 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full animate-aura-breathe"
              style={{
                background:
                  'radial-gradient(circle, rgba(228,169,168,0.34) 0%, rgba(159,18,57,0.18) 55%, transparent 75%)',
              }}
            />
            <Heart className="relative w-8 h-8 text-[#e4a9a8] stroke-[1.4] drop-shadow-[0_0_16px_rgba(228,169,168,0.55)]" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-champagne-gradient leading-[1.12] mb-5">
            {accessStatus.siteTitle}
          </h1>

          <p className="font-prose italic text-[15px] md:text-[17px] text-[#eedcd6]/82 leading-relaxed max-w-md mx-auto mb-10">
            {accessStatus.loginSubtitle}
          </p>

          {/* Glassmorphic secret gate card */}
          <div className="relative glass-velvet rounded-2xl p-7 sm:p-9">
            {/* Soft animated heart corner accents around the input card */}
            <Heart
              aria-hidden="true"
              className="absolute -top-2.5 left-8 w-5 h-5 text-[#e6c79c]/65 fill-[#360d1b] animate-aura-breathe"
            />
            <Heart
              aria-hidden="true"
              className="absolute -bottom-2.5 right-8 w-5 h-5 text-[#e4a9a8]/65 fill-[#360d1b] animate-aura-breathe"
            />

            {accessStatus.loading ? (
              <p className="text-sm text-[#e8d6d0]/70 py-6">Preparing the entrance...</p>
            ) : inFirstRunSetup ? (
              <form onSubmit={handleSetup} className="space-y-5 text-left">
                <div className="text-center mb-2">
                  <p className="font-display text-2xl text-[#e6c79c] mb-1">
                    Set Your Secret Code
                  </p>
                  <p className="text-xs md:text-sm text-[#e8d6d0]/75 leading-relaxed">
                    Choose the private code that unlocks this website. It is hashed securely on the
                    server and never stored in browser code.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="setup-code"
                    className="block text-xs tracking-wide text-[#e6c79c]/90 mb-2"
                  >
                    Secret Access Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#e4a9a8]/70 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      id="setup-code"
                      type={showCode ? 'text' : 'password'}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="Enter your chosen code"
                      autoComplete="new-password"
                      className="w-full rounded-xl bg-[#0d0508]/85 border border-[#e6c79c]/28 pl-11 pr-11 py-3.5 text-center tracking-[0.25em] text-[#f8efea] placeholder:tracking-normal placeholder:text-[#b99b95]/60 focus:outline-none focus:border-[#e6c79c] focus:ring-2 focus:ring-[#e6c79c]/25 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      aria-label={showCode ? 'Hide code' : 'Show code'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#e4a9a8]/70 hover:text-[#f8efea] cursor-pointer"
                    >
                      {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-confirm"
                    className="block text-xs tracking-wide text-[#e6c79c]/90 mb-2"
                  >
                    Confirm Secret Code
                  </label>
                  <input
                    id="setup-confirm"
                    type={showCode ? 'text' : 'password'}
                    value={confirmCode}
                    onChange={(e) => setConfirmCode(e.target.value)}
                    placeholder="Re-enter your chosen code"
                    autoComplete="new-password"
                    className="w-full rounded-xl bg-[#0d0508]/85 border border-[#e6c79c]/28 px-4 py-3.5 text-center tracking-[0.25em] text-[#f8efea] placeholder:tracking-normal placeholder:text-[#b99b95]/60 focus:outline-none focus:border-[#e6c79c] focus:ring-2 focus:ring-[#e6c79c]/25 transition-all"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {errorMsg && (
                    <motion.p
                      key={shakeKey}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      role="alert"
                      className="text-sm text-[#f7b7c2] text-center"
                    >
                      {errorMsg}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold-glow w-full py-3.5 rounded-full text-sm md:text-base font-medium tracking-wide cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Code & Enter'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleUnlock} className="space-y-6">
                <div className="relative">
                  {/* Soft pulsing heart glow ring directly behind the input */}
                  <div
                    aria-hidden="true"
                    className="absolute -inset-1.5 rounded-2xl animate-aura-breathe pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(120deg, rgba(159,18,57,0.28), rgba(230,199,156,0.22), rgba(228,169,168,0.26))',
                      filter: 'blur(10px)',
                    }}
                  />

                  <div className="relative">
                    <label htmlFor="secret-code" className="sr-only">
                      Secret access code
                    </label>
                    <Lock className="w-4 h-4 text-[#e6c79c]/70 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      id="secret-code"
                      type={showCode ? 'text' : 'password'}
                      inputMode="numeric"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter our secret code"
                      autoComplete="off"
                      className="w-full rounded-xl bg-[#0e060a]/92 border border-[#e6c79c]/36 pl-11 pr-11 py-4 text-center text-lg tracking-[0.35em] text-[#fdf4ee] placeholder:text-sm placeholder:tracking-normal placeholder:text-[#c9aba4]/60 focus:outline-none focus:border-[#e6c79c] focus:ring-2 focus:ring-[#e6c79c]/30 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      aria-label={showCode ? 'Hide secret code' : 'Show secret code'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#e4a9a8]/70 hover:text-[#f8efea] p-1 cursor-pointer"
                    >
                      {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {errorMsg && (
                    <motion.p
                      key={shakeKey}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0, x: [0, -7, 7, -4, 4, 0] }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.42 }}
                      role="alert"
                      className="text-sm text-[#f7c0c9] leading-relaxed"
                    >
                      {errorMsg}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold-glow w-full py-3.5 rounded-full text-base font-medium tracking-wide cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Unlocking...' : 'Unlock'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </main>

      {/* Quiet footer with Owner Studio link */}
      <footer className="relative z-20 px-6 py-5 text-center text-xs text-[#cbb1aa]/65">
        <span>Made quietly for two hearts</span>
        <span aria-hidden="true" className="mx-2.5">
          ·
        </span>
        <Link
          to="/studio"
          className="hover:text-[#e6c79c] underline underline-offset-4 decoration-[#e6c79c]/25 transition-colors"
        >
          Owner Studio
        </Link>
      </footer>
    </div>
  );
};
