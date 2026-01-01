'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';

interface EnvelopeProps {
  onComplete: () => void;
  senderName?: string;
}

export default function Envelope({ onComplete, senderName = 'Musab' }: EnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<{ left: string; top: string; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setParticles(
        Array.from({ length: 20 }).map(() => ({
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          duration: 2 + Math.random() * 2,
          delay: Math.random() * 2,
        }))
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Initial entrance animation
    const tl = gsap.timeline();
    
    tl.fromTo(
      envelopeRef.current,
      { scale: 0.8, opacity: 0, y: 50 },
      { scale: 1, opacity: 1, y: 0, duration: 1, ease: 'back.out(1.5)' }
    );

    tl.to({}, { duration: 0.5, onComplete: () => setIsReady(true) });

    return () => {
      tl.kill();
    };
  }, []);

  const handleClick = () => {
    if (!isReady || isOpening) return;
    setIsOpening(true);

    const tl = gsap.timeline();

    if (sealRef.current) {
        // Seal glow and break
        tl.to(sealRef.current, {
        scale: 1.2,
        boxShadow: '0 0 40px rgba(236, 72, 153, 0.8)',
        duration: 0.3,
        ease: 'power2.out',
        });

        tl.to(sealRef.current, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
        });
    }

    // Open flap
    tl.to('.envelope-flap', {
      rotateX: 180,
      duration: 0.6,
      ease: 'power2.inOut',
    });

    // Show and rise letter
    tl.add(() => setShowLetter(true));

    // Wait for render cycle to ensure letterRef is populated
    tl.add(() => {}, "+=0.1");

    tl.add(() => {
        if (letterRef.current) {
            gsap.to(letterRef.current, {
                y: -120,
                duration: 0.8,
                ease: 'power3.out',
            });
        }
    });
    
    // Wait a moment, then transition
    tl.to({}, {
      duration: 1.5,
      onComplete: () => {
        // Fade out everything
        if (envelopeRef.current) {
            gsap.to(envelopeRef.current, {
            opacity: 0,
            scale: 0.9,
            duration: 0.5,
            onComplete: onComplete,
            });
        } else {
            onComplete();
        }
      },
    });
  };


  return (
    <div className="fixed inset-0 flex items-center justify-center animated-bg">
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white/30"
            style={{
              left: p.left,
              top: p.top,
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Main envelope */}
      <div
        ref={envelopeRef}
        className="relative cursor-pointer envelope"
        onClick={handleClick}
        style={{ opacity: 0 }}
      >
        {/* Envelope body */}
        <div className="relative w-[400px] h-[280px] md:w-[500px] md:h-[350px]">
          {/* Back of envelope */}
          <div className="absolute inset-0 envelope-body rounded-lg shadow-2xl">
            {/* Inner shadow for depth */}
            <div className="absolute inset-4 bg-gradient-to-b from-transparent to-black/5 rounded" />
          </div>

          {/* Letter (hidden initially) */}
          <AnimatePresence>
            {showLetter && (
              <motion.div
                ref={letterRef}
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-x-6 top-6 bottom-6 bg-white rounded-lg shadow-lg overflow-hidden"
              >
                {/* Letter content */}
                <div className="h-full p-6 flex flex-col">
                  {/* Letter lines */}
                  <div className="space-y-3 flex-1">
                    <div className="text-center">
                      <span className="text-3xl">💕</span>
                    </div>
                    <motion.p
                      className="text-gray-700 text-center font-serif text-lg"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      Seninle geçen yılımız...
                    </motion.p>
                    <motion.p
                      className="text-gray-500 text-center text-sm mt-4"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                    >
                      2025
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Front flap */}
          <div
            className="envelope-flap absolute inset-x-0 top-0 h-1/2 origin-top"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Flap front */}
            <div
              className="absolute inset-0"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <svg viewBox="0 0 500 175" className="w-full h-full">
                <defs>
                  <linearGradient id="flapGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#e8d4c0" />
                    <stop offset="100%" stopColor="#f8e6d3" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,0 L250,150 L500,0 L500,175 L0,175 Z"
                  fill="url(#flapGradient)"
                />
                <path
                  d="M0,0 L250,150 L500,0"
                  fill="none"
                  stroke="#d4c4b0"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Flap back */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateX(180deg)',
              }}
            >
              <div className="w-full h-full bg-gradient-to-b from-[#d8c8b4] to-[#c8b8a4] rounded-t-lg" />
            </div>
          </div>

          {/* Seal */}
          <div
            ref={sealRef}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 envelope-seal w-16 h-16 flex items-center justify-center shadow-lg pulse-glow"
          >
            <span className="text-2xl">💝</span>
          </div>

          {/* Bottom of envelope (front) */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#f0dcc8] to-[#f8e6d3] rounded-b-lg" />
        </div>

        {/* Text below envelope */}
        <motion.div
          className="text-center mt-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <p className="text-xl md:text-2xl text-text-primary font-light">
            <span className="gradient-text font-medium">{senderName}</span>
            <span className="text-text-secondary"> sana bir mesaj gönderdi.</span>
          </p>

          {/* Click hint */}
          <motion.p
            className="text-sm text-text-muted mt-4"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Açmak için dokun
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
