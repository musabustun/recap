'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';

interface TimeMachineProps {
  onComplete: () => void;
  targetYear?: number;
  targetMonth?: string;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
}

export default function TimeMachine({ 
  onComplete, 
  targetYear = 2025,
  targetMonth = 'January'
}: TimeMachineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'intro' | 'warp' | 'arrival'>('intro');
  const [displayYear, setDisplayYear] = useState(2025);
  const [displayMonth, setDisplayMonth] = useState(12); // December
  const [stars, setStars] = useState<Star[]>([]);
  const animationRef = useRef<number | null>(null);

  // Generate initial stars
  useEffect(() => {
    const newStars: Star[] = [];
    for (let i = 0; i < 200; i++) {
      newStars.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.5,
      });
    }
    setStars(newStars);
  }, []);

  // Main animation sequence
  useEffect(() => {
    const timeline = gsap.timeline();

    // Phase 1: Intro text
    timeline.to({}, {
      duration: 1.5,
      onComplete: () => setPhase('warp'),
    });

    // Phase 2: Warp speed
    timeline.to({}, {
      duration: 3,
      onUpdate: function() {
        const progress = this.progress();
        // Rapid month/year countdown effect
        const monthProgress = Math.floor((1 - progress) * 12) + 1;
        setDisplayMonth(monthProgress);
        
        // Keep year at 2025 but show different months
        if (progress > 0.95) {
          setDisplayMonth(1);
        }
      },
      onComplete: () => setPhase('arrival'),
    });

    // Phase 3: Arrival
    timeline.to({}, {
      duration: 2,
      onComplete: onComplete,
    });

    return () => {
      timeline.kill();
    };
  }, [onComplete]);

  // Star warp animation
  useEffect(() => {
    if (phase !== 'warp') return;

    let startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / 3000, 1); // 3 second warp
      
      setStars(prevStars => 
        prevStars.map(star => {
          // Calculate new position - stars streak toward center
          const centerX = 50;
          const centerY = 50;
          const dx = star.x - centerX;
          const dy = star.y - centerY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Speed increases with warp progress
          const warpSpeed = star.speed * (1 + progress * 10);
          
          // Move star toward center (warp effect)
          let newX = star.x - (dx / distance) * warpSpeed * 0.5;
          let newY = star.y - (dy / distance) * warpSpeed * 0.5;
          
          // Reset stars that reach center
          if (Math.abs(newX - centerX) < 5 && Math.abs(newY - centerY) < 5) {
            // Respawn at edge
            const angle = Math.random() * Math.PI * 2;
            newX = centerX + Math.cos(angle) * 70;
            newY = centerY + Math.sin(angle) * 70;
          }
          
          return {
            ...star,
            x: newX,
            y: newY,
            opacity: Math.min(1, star.opacity + progress * 0.5),
          };
        })
      );

      if (phase === 'warp') {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [phase]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div ref={containerRef} className="fixed inset-0 overflow-hidden bg-black">
      {/* Deep space gradient background */}
      <div 
        className="absolute inset-0"
        style={{
          background: phase === 'warp' 
            ? 'radial-gradient(ellipse at center, #0a0a2a 0%, #000 50%, #000 100%)'
            : 'radial-gradient(ellipse at center, #1a0a2a 0%, #0a0a1a 50%, #000 100%)',
          transition: 'background 1s ease',
        }}
      />

      {/* Star field */}
      <div className="absolute inset-0">
        {stars.map(star => {
          const centerX = 50;
          const centerY = 50;
          const dx = star.x - centerX;
          const dy = star.y - centerY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Calculate streak length based on warp phase
          const streakLength = phase === 'warp' ? Math.min(distance * 0.5, 30) : 0;
          const angle = Math.atan2(dy, dx);
          
          return (
            <div
              key={star.id}
              className="absolute rounded-full"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: phase === 'warp' ? `${streakLength}px` : `${star.size}px`,
                height: `${star.size}px`,
                background: phase === 'warp'
                  ? `linear-gradient(${angle * (180/Math.PI)}deg, rgba(255,255,255,${star.opacity}) 0%, transparent 100%)`
                  : `rgba(255, 255, 255, ${star.opacity})`,
                transform: phase === 'warp' ? `rotate(${angle}rad)` : 'none',
                boxShadow: phase === 'warp' 
                  ? `0 0 ${star.size * 4}px rgba(255, 255, 255, 0.5)`
                  : `0 0 ${star.size * 2}px rgba(255, 255, 255, 0.3)`,
                transition: 'width 0.1s, transform 0.1s',
              }}
            />
          );
        })}
      </div>

      {/* Warp tunnel rings */}
      <AnimatePresence>
        {phase === 'warp' && (
          <>
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute top-1/2 left-1/2 rounded-full border-2"
                style={{
                  borderColor: `rgba(236, 72, 153, ${0.3 - i * 0.05})`,
                  boxShadow: `0 0 30px rgba(236, 72, 153, ${0.2 - i * 0.03})`,
                }}
                initial={{ 
                  width: 0, 
                  height: 0, 
                  x: '-50%', 
                  y: '-50%',
                  opacity: 0 
                }}
                animate={{ 
                  width: ['0vmax', '200vmax'],
                  height: ['0vmax', '200vmax'],
                  opacity: [0, 0.6, 0],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.4,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Center vortex glow */}
      <AnimatePresence>
        {phase === 'warp' && (
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 2 }}
            transition={{ duration: 0.5 }}
          >
            <div 
              className="w-32 h-32 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(236, 72, 153, 0.8) 0%, rgba(236, 72, 153, 0) 70%)',
                filter: 'blur(20px)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Intro text */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.h1
              className="text-4xl md:text-6xl font-light text-white text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <span className="block text-text-secondary text-2xl md:text-3xl mb-4">
                Let&apos;s travel back to
              </span>
              <span className="gradient-text font-semibold">
                {targetMonth} {targetYear}
              </span>
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Date counter during warp */}
      <AnimatePresence>
        {phase === 'warp' && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center z-10"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center">
              <motion.div
                className="text-6xl md:text-8xl font-bold text-white"
                style={{ textShadow: '0 0 40px rgba(236, 72, 153, 0.5)' }}
              >
                {months[displayMonth - 1]}
              </motion.div>
              <motion.div
                className="text-3xl md:text-4xl text-primary-400 mt-2"
              >
                {displayYear}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arrival */}
      <AnimatePresence>
        {phase === 'arrival' && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6, ease: 'backOut' }}
              >
                <span className="text-6xl">✨</span>
              </motion.div>
              <motion.h1
                className="text-5xl md:text-7xl font-bold gradient-text mt-4"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                {targetMonth} {targetYear}
              </motion.h1>
              <motion.p
                className="text-xl text-text-secondary mt-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                Where our story begins...
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vignette overlay */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)',
        }}
      />
    </div>
  );
}
