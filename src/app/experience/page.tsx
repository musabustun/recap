'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import OrientationLock from '@/components/OrientationLock';
import SceneManager from '@/components/SceneManager';
import ParticleBackground from '@/components/ParticleBackground';
import type { Scene } from '@/types';

export default function ExperiencePage() {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFinal, setShowFinal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function fetchScenes() {
      try {
        const response = await fetch('/api/scenes');
        const data = await response.json();
        
        if (data.success) {
          setScenes(data.data);
        } else {
          setError('Failed to load memories');
        }
      } catch {
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    }

    fetchScenes();
  }, []);

  const handleComplete = () => {
    setShowFinal(true);
  };

  const handleRestart = () => {
    router.push('/');
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-bg-deep">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            className="text-5xl mb-4"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            💝
          </motion.div>
          <p className="text-text-secondary">Loading memories...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-bg-deep">
        <div className="text-center glass-card p-8">
          <span className="text-4xl mb-4 block">😢</span>
          <h2 className="text-xl text-text-primary mb-2">Something went wrong</h2>
          <p className="text-text-secondary mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (showFinal) {
    return (
      <OrientationLock>
        <div className="fixed inset-0 flex items-center justify-center animated-bg overflow-hidden">
          {/* Particle effects */}
          <ParticleBackground preset="hearts" />
          
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="text-center z-10 px-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className="text-8xl mb-8"
            >
              💕
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-4xl md:text-6xl font-bold gradient-text mb-6"
            >
              Here&apos;s to Many More Memories
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="text-xl text-text-secondary max-w-lg mx-auto mb-8"
            >
              Thank you for being part of my 2025. Every moment with you is a treasure.
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="text-2xl text-primary-400 font-medium mb-8"
            >
              I love you ❤️
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.5 }}
            >
              <button 
                onClick={handleRestart}
                className="glass-button text-lg"
              >
                ↻ Watch Again
              </button>
            </motion.div>
          </motion.div>

          {/* Decorative elements */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary-500/10 blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-accent-gold/10 blur-3xl" />
          </motion.div>
        </div>
      </OrientationLock>
    );
  }

  return (
    <OrientationLock>
      <SceneManager scenes={scenes} onComplete={handleComplete} />
    </OrientationLock>
  );
}
