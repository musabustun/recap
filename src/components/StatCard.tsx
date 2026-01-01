'use client';

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';

interface StatCardProps {
  icon: string;
  value: string | number;
  label: string;
  suffix?: string;
  delay?: number;
}

export default function StatCard({
  icon,
  value,
  label,
  suffix = '',
  delay = 0,
}: StatCardProps) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const numericValue = typeof value === 'number' ? value : parseInt(value as string, 10);
  const isNumeric = !isNaN(numericValue);
  const [particles, setParticles] = useState<{ x: string; y: string }[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setParticles(
        Array.from({ length: 6 }).map(() => ({
          x: `${50 + (Math.random() - 0.5) * 100}%`,
          y: `${50 + (Math.random() - 0.5) * 100}%`,
        }))
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!valueRef.current || !isNumeric) return;

    // Animate number counting up
    const obj = { val: 0 };
    gsap.to(obj, {
      val: numericValue,
      duration: 2,
      delay: delay + 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        if (valueRef.current) {
          valueRef.current.textContent = Math.floor(obj.val).toLocaleString() + suffix;
        }
      },
    });
  }, [numericValue, suffix, delay, isNumeric]);

  return (
    <motion.div
      className="glass-card stat-card min-w-[160px]"
      // ... (keep existing props)
    >
      {/* ... (keep Icon, Value, Label) ... */}
      <motion.span
        className="text-3xl mb-2"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: delay + 0.2, type: 'spring', stiffness: 500 }}
      >
        {icon}
      </motion.span>

      {/* Value */}
      <span
        ref={valueRef}
        className="stat-value gradient-text"
      >
        {isNumeric ? '0' + suffix : value}
      </span>

      {/* Label */}
      <span className="stat-label">{label}</span>

      {/* Decorative particles on reveal */}
      <motion.div
        className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay }}
      >
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary-400"
            initial={{
              x: '50%',
              y: '50%',
              opacity: 0,
            }}
            animate={{
              x: p.x,
              y: p.y,
              opacity: [0, 1, 0],
            }}
            transition={{
              delay: delay + 0.3,
              duration: 0.8,
              ease: 'easeOut',
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
