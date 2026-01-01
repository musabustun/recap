'use client';

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import Image from 'next/image';
import type { Scene as SceneType, SceneStatistic } from '@/types';
import { sceneAnimations } from '@/lib/animations';
import StatCard from './StatCard';

interface SceneProps {
  scene: SceneType;
  isActive: boolean;
  direction: 'forward' | 'backward';
}

export default function Scene({ scene, isActive }: SceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  // Parse statistics if available
  const statistics: SceneStatistic[] = (() => {
    try {
      if (!scene.statistics) return [];
      const stats = JSON.parse(scene.statistics);
      return Array.isArray(stats) ? stats : [];
    } catch (e) {
      console.warn('Failed to parse scene statistics:', e);
      return [];
    }
  })();

  // Date formatting
  const formattedDate = new Date(scene.date).toLocaleDateString('tr-TR', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Caption animation
  useEffect(() => {
    if (!isActive || !captionRef.current) return;

    const tl = gsap.timeline();

    // Animate caption characters
    const chars = captionRef.current.querySelectorAll('.caption-char');
    if (chars && chars.length > 0) {
      tl.fromTo(
        chars,
        { opacity: 0, y: 20 },
        { 
          opacity: 1, 
          y: 0, 
          stagger: 0.02, 
          duration: 0.3,
          ease: 'power2.out',
          delay: 0.5,
        }
      );
    }

    return () => {
      tl.kill();
    };
  }, [isActive]);

  // Split caption into characters for animation
  const renderCaption = (text: string) => {
    return text.split('').map((char, i) => (
      <span key={i} className="caption-char inline-block" style={{ opacity: 0 }}>
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));
  };

  // Get animation preset
  const animationPreset = sceneAnimations[scene.animation_style];
  const variants = {
    initial: animationPreset.initial,
    animate: animationPreset.animate,
    exit: {
      ...animationPreset.exit,
      transition: {
        ...animationPreset.transition,
        duration: 0.5,
      },
    },
  };

  // Handle live photo behavior (video plays on hover/touch)
  const handleInteractionStart = () => {
    if (scene.media_type === 'live_photo') {
      setVideoPlaying(true);
    }
  };

  const handleInteractionEnd = () => {
    if (scene.media_type === 'live_photo') {
      setVideoPlaying(false);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      className="scene-container"
      initial="initial"
      animate={isActive ? 'animate' : 'exit'}
      exit="exit"
      variants={variants as any} // eslint-disable-line @typescript-eslint/no-explicit-any
      transition={animationPreset.transition as any} // eslint-disable-line @typescript-eslint/no-explicit-any
      onPointerDown={handleInteractionStart}
      onPointerUp={handleInteractionEnd}
      onPointerLeave={handleInteractionEnd}
    >
      {/* Media */}
      <div className="absolute inset-0">
        {scene.media_type === 'photo' && (
          <Image
            src={scene.media_url}
            alt={scene.title}
            fill
            className={`scene-media object-cover transition-opacity duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            priority={isActive}
            sizes="100vw"
          />
        )}
        
        {scene.media_type === 'video' && (
          <video
            src={scene.media_url}
            className="scene-media"
            autoPlay
            muted
            loop
            playsInline
          />
        )}

        {scene.media_type === 'live_photo' && (
          <>
            {/* Show image by default */}
            <Image
              src={scene.media_url.replace(/\.[^/.]+$/, '.jpg')}
              alt={scene.title}
              fill
              className={`scene-media object-cover transition-opacity duration-300 ${
                videoPlaying ? 'opacity-0' : 'opacity-100'
              }`}
              sizes="100vw"
            />
            {/* Video overlay for live photo */}
            <video
              src={scene.media_url}
              className={`scene-media transition-opacity duration-300 ${
                videoPlaying ? 'opacity-100' : 'opacity-0'
              }`}
              autoPlay={videoPlaying}
              muted
              loop
              playsInline
            />
            {/* Live indicator */}
            <motion.div
              className="absolute top-6 left-6 glass-subtle px-3 py-1 flex items-center gap-2"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
              <span className="text-xs text-text-secondary uppercase tracking-wide">Canlı</span>
            </motion.div>
          </>
        )}

        {/* Loading placeholder */}
        {!imageLoaded && scene.media_type === 'photo' && (
          <div className="absolute inset-0 bg-bg-deep flex items-center justify-center">
            <motion.div
              className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        )}
      </div>

      {/* Gradient overlay */}
      <div className="scene-overlay" />

      {/* Date badge */}
      <motion.div
        className="absolute top-6 right-6 glass px-4 py-2"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <span className="text-sm text-text-secondary">{formattedDate}</span>
      </motion.div>

      {/* Statistics cards */}
      {statistics.length > 0 && (
        <motion.div
          className="absolute top-1/2 left-6 -translate-y-1/2 flex flex-col gap-4"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          {statistics.map((stat, index) => (
            <StatCard
              key={index}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              suffix={stat.suffix}
              delay={0.2 * index}
            />
          ))}
        </motion.div>
      )}

      {/* Caption */}
      <div className="scene-caption">
        {/* Title */}
        <motion.h2
          className="text-3xl md:text-5xl font-bold text-white mb-4 text-glow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {scene.title}
        </motion.h2>

        {/* Caption text */}
        {scene.caption && (
          <div
            ref={captionRef}
            className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto"
          >
            {renderCaption(scene.caption)}
          </div>
        )}
      </div>

      {/* Navigation hint */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-text-muted text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 2, duration: 0.5 }}
      >
        <span>Devam etmek için kaydır</span>
        <motion.span
          animate={{ x: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          →
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
