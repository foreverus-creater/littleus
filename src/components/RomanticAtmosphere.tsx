import React, { useEffect, useMemo, useRef } from 'react';

interface RomanticAtmosphereProps {
  variant?: 'default' | 'petals' | 'hearts' | 'stars';
}

export const RomanticAtmosphere: React.FC<RomanticAtmosphereProps> = ({
  variant = 'default',
}) => {
  const glowRef = useRef<HTMLDivElement | null>(null);

  const stars = useMemo(
    () =>
      Array.from({ length: variant === 'stars' ? 42 : 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37.3 + 11) % 98}%`,
        top: `${(i * 23.7 + 5) % 92}%`,
        size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
        duration: `${3.2 + (i % 5) * 0.9}s`,
        delay: `${(i % 7) * 0.65}s`,
      })),
    [variant]
  );

  const petals = useMemo(() => {
    const count = variant === 'petals' ? 14 : variant === 'stars' ? 6 : 8;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 19.4 + 4) % 95}%`,
      size: 11 + (i % 4) * 4,
      duration: `${14 + (i % 6) * 2.8}s`,
      delay: `${-(i * 2.7)}s`,
      hue: i % 2 === 0 ? 'rgba(159, 18, 57, 0.55)' : 'rgba(202, 74, 102, 0.44)',
    }));
  }, [variant]);

  const hearts = useMemo(() => {
    const count = variant === 'hearts' ? 14 : 6;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 21.8 + 8) % 92}%`,
      size: 12 + (i % 4) * 4,
      duration: `${16 + (i % 5) * 3.2}s`,
      delay: `${-(i * 3.1)}s`,
    }));
  }, [variant]);

  // Subtle custom cursor aura on fine-pointer desktop devices (leaves real cursor intact)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const handleMove = (e: MouseEvent) => {
      if (!glowRef.current) return;
      glowRef.current.style.transform = `translate3d(${e.clientX - 110}px, ${e.clientY - 110}px, 0)`;
      glowRef.current.style.opacity = '1';
    };

    const handleLeave = () => {
      if (!glowRef.current) return;
      glowRef.current.style.opacity = '0';
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Desktop subtle cursor light halo */}
      <div
        ref={glowRef}
        className="hidden md:block fixed top-0 left-0 w-[220px] h-[220px] rounded-full opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle, rgba(228,169,168,0.11) 0%, rgba(159,18,57,0.05) 45%, transparent 72%)',
        }}
      />

      {/* Twinkling champagne stars */}
      {stars.map((s) => (
        <span
          key={`star-${s.id}`}
          className="absolute rounded-full animate-star-twinkle"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.id % 3 === 0 ? '#f5cbd0' : '#e6c79c',
            boxShadow: `0 0 ${s.size * 3}px rgba(230, 199, 156, 0.45)`,
            animationDuration: s.duration,
            animationDelay: s.delay,
          }}
        />
      ))}

      {/* Drifting crimson rose petals */}
      {petals.map((p) => (
        <svg
          key={`petal-${p.id}`}
          viewBox="0 0 24 24"
          className="absolute -top-6 animate-petal-drift"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        >
          <path
            d="M12 2C7 5 3 10.5 5.2 16.5C7 21.2 12 22 12 22C12 22 17 21.2 18.8 16.5C21 10.5 17 5 12 2Z"
            fill={p.hue}
          />
        </svg>
      ))}

      {/* Delicate floating heart outlines */}
      {hearts.map((h) => (
        <svg
          key={`heart-${h.id}`}
          viewBox="0 0 24 24"
          className="absolute bottom-0 animate-heart-rise"
          style={{
            left: h.left,
            width: `${h.size}px`,
            height: `${h.size}px`,
            animationDuration: h.duration,
            animationDelay: h.delay,
          }}
        >
          <path
            d="M12 20.5C12 20.5 3.5 15 3.5 8.8C3.5 5.9 5.7 4 8.2 4C9.9 4 11.3 4.9 12 6.2C12.7 4.9 14.1 4 15.8 4C18.3 4 20.5 5.9 20.5 8.8C20.5 15 12 20.5 12 20.5Z"
            fill={variant === 'hearts' ? 'rgba(228, 169, 168, 0.22)' : 'none'}
            stroke="rgba(228, 169, 168, 0.36)"
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </div>
  );
};
