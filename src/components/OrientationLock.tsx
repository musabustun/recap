'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function OrientationLock({ children }: { children: React.ReactNode }) {
  const [isPortrait, setIsPortrait] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);

    const checkOrientation = () => {
      // Only check on tablet/mobile devices
      const isMobileOrTablet = window.innerWidth <= 1366;
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(isMobileOrTablet && portrait);
    };

    checkOrientation();

    // Listen for orientation changes
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    // Also use matchMedia for more reliable detection
    const mediaQuery = window.matchMedia('(orientation: portrait)');
    const handleOrientationChange = (e: MediaQueryListEvent) => {
      const isMobileOrTablet = window.innerWidth <= 1366;
      setIsPortrait(isMobileOrTablet && e.matches);
    };
    mediaQuery.addEventListener('change', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      mediaQuery.removeEventListener('change', handleOrientationChange);
    };
  }, []);

  // Don't render anything until mounted to avoid hydration mismatch
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <>
      <AnimatePresence>
        {isPortrait && (
          <motion.div
            className="orientation-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Decorative background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary-500/10 blur-3xl" />
              <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-accent-rose/10 blur-3xl" />
            </div>

            {/* Rotate Icon */}
            <motion.div
              className="rotate-icon"
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, 90, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full"
              >
                {/* Phone outline */}
                <rect
                  x="25"
                  y="15"
                  width="50"
                  height="70"
                  rx="8"
                  stroke="url(#gradient)"
                  strokeWidth="3"
                  fill="none"
                />
                {/* Screen */}
                <rect
                  x="30"
                  y="22"
                  width="40"
                  height="50"
                  rx="2"
                  fill="rgba(236, 72, 153, 0.2)"
                />
                {/* Home button */}
                <circle cx="50" cy="78" r="4" fill="rgba(236, 72, 153, 0.5)" />
                {/* Rotation arrows */}
                <path
                  d="M85 50 C85 70, 70 85, 50 85"
                  stroke="rgba(255,255,255,0.5)"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="5,5"
                />
                <polygon
                  points="50,90 45,82 55,82"
                  fill="rgba(255,255,255,0.5)"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#d4a574" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>

            {/* Message */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-semibold gradient-text">
                Cihazını Döndür
              </h2>
              <p className="text-text-secondary max-w-xs mx-auto">
                En iyi deneyim için lütfen cihazını yatay konuma getir
              </p>
            </motion.div>

            {/* Decorative hearts */}
            <motion.div
              className="absolute bottom-10 left-1/2 -translate-x-1/2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <motion.span
                    key={i}
                    className="text-primary-400 text-xl"
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  >
                    ♥
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
}
