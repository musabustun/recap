'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Scene as SceneType } from '@/types';
import Scene from './Scene';

interface SceneManagerProps {
  scenes: SceneType[];
  onComplete?: () => void;
}

export default function SceneManager({ scenes, onComplete }: SceneManagerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentScene = scenes[currentIndex];
  const isFirstScene = currentIndex === 0;
  const isLastScene = currentIndex === scenes.length - 1;

  // Navigate to next scene
  const goToNext = useCallback(() => {
    if (isLastScene) {
      onComplete?.();
      return;
    }
    setDirection('forward');
    setCurrentIndex(prev => prev + 1);
  }, [isLastScene, onComplete]);

  // Navigate to previous scene
  const goToPrevious = useCallback(() => {
    if (isFirstScene) return;
    setDirection('backward');
    setCurrentIndex(prev => prev - 1);
  }, [isFirstScene]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrevious]);

  // Touch/swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
    };

    const diffX = touchStartRef.current.x - touchEnd.x;
    const diffY = touchStartRef.current.y - touchEnd.y;

    // Only trigger if horizontal swipe is more significant than vertical
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        goToNext(); // Swipe left = next
      } else {
        goToPrevious(); // Swipe right = previous
      }
    }

    touchStartRef.current = null;
  };

  // Click navigation (click right half = next, left half = previous)
  const handleClick = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const clickX = e.clientX - rect.left;
    const halfWidth = rect.width / 2;

    if (clickX > halfWidth) {
      goToNext();
    } else {
      goToPrevious();
    }
  };

  if (scenes.length === 0) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-bg-deep">
        <div className="text-center">
          <span className="text-6xl mb-4 block">💝</span>
          <h2 className="text-2xl text-text-secondary">No memories yet</h2>
          <p className="text-text-muted mt-2">Add some scenes in the admin panel</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden bg-bg-deep"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleClick}
    >
      {/* Scene container */}
      <AnimatePresence mode="wait" initial={false}>
        <Scene
          key={currentScene.id}
          scene={currentScene}
          isActive={true}
          direction={direction}
        />
      </AnimatePresence>

      {/* Progress indicator */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {scenes.map((_, index) => (
          <motion.button
            key={index}
            className={`h-1 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'w-8 bg-primary-500'
                : index < currentIndex
                ? 'w-4 bg-primary-500/50'
                : 'w-4 bg-white/20'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setDirection(index > currentIndex ? 'forward' : 'backward');
              setCurrentIndex(index);
            }}
            whileHover={{ scale: 1.2 }}
            aria-label={`Go to scene ${index + 1}`}
          />
        ))}
      </div>

      {/* Navigation arrows (visible on hover/desktop) */}
      <div className="hidden md:flex absolute inset-y-0 left-0 items-center p-4 z-20">
        <motion.button
          className={`glass-button p-3 ${isFirstScene ? 'opacity-30 cursor-not-allowed' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            goToPrevious();
          }}
          disabled={isFirstScene}
          whileHover={!isFirstScene ? { scale: 1.1 } : {}}
          whileTap={!isFirstScene ? { scale: 0.95 } : {}}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </motion.button>
      </div>

      <div className="hidden md:flex absolute inset-y-0 right-0 items-center p-4 z-20">
        <motion.button
          className="glass-button p-3"
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </motion.button>
      </div>

      {/* Scene counter */}
      <motion.div
        className="absolute bottom-6 right-6 glass px-4 py-2 z-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <span className="text-sm text-text-secondary">
          {currentIndex + 1} / {scenes.length}
        </span>
      </motion.div>
    </div>
  );
}
