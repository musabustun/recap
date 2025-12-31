import type { AnimationStyle, AnimationPreset } from '@/types';
import { TIMING, EASING } from './constants';

// Framer Motion animation presets
export const sceneAnimations: Record<AnimationStyle, AnimationPreset> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: TIMING.slow, ease: EASING.smooth },
  },
  slide: {
    initial: { opacity: 0, x: 100 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -100 },
    transition: { duration: TIMING.slow, ease: EASING.dramatic },
  },
  zoom: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.2 },
    transition: { duration: TIMING.slow, ease: EASING.bounce },
  },
  reveal: {
    initial: { opacity: 0, clipPath: 'inset(50% 50% 50% 50%)' },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
    exit: { opacity: 0, clipPath: 'inset(50% 50% 50% 50%)' },
    transition: { duration: TIMING.verySlow, ease: EASING.dramatic },
  },
};

// GSAP timeline configurations
export const gsapConfigs = {
  timeMachine: {
    starField: {
      duration: 3,
      stagger: 0.01,
      ease: 'power4.in',
    },
    yearCounter: {
      duration: 2.5,
      ease: 'power2.inOut',
    },
    warpTunnel: {
      duration: 2,
      ease: 'power4.inOut',
    },
  },
  envelope: {
    seal: {
      duration: 0.4,
      ease: 'back.out(2)',
    },
    flap: {
      duration: 0.6,
      ease: 'power2.inOut',
    },
    letter: {
      duration: 0.8,
      ease: 'power3.out',
    },
  },
  text: {
    typewriter: {
      stagger: 0.03,
      ease: 'none',
    },
    fadeIn: {
      duration: 0.6,
      ease: 'power2.out',
    },
  },
  statCard: {
    counter: {
      duration: 2,
      ease: 'power2.out',
    },
    reveal: {
      duration: 0.5,
      ease: 'back.out(1.5)',
    },
  },
};

// Scene transition variants for different moods
export const moodVariants = {
  romantic: {
    background: 'linear-gradient(135deg, #0f0a1a 0%, #1a0a1a 50%, #0f0a1a 100%)',
    accent: '#ec4899',
    particles: 'hearts',
  },
  nostalgic: {
    background: 'linear-gradient(135deg, #1a1510 0%, #0f0a05 100%)',
    accent: '#d4a574',
    particles: 'sparkle',
  },
  celebratory: {
    background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2a 100%)',
    accent: '#a855f7',
    particles: 'confetti',
  },
  serene: {
    background: 'linear-gradient(135deg, #0a1a1a 0%, #0a0f1a 100%)',
    accent: '#06b6d4',
    particles: 'stars',
  },
};
