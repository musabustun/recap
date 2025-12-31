// Theme colors - Romantic palette
export const COLORS = {
  // Primary - Deep Romantic
  primary: {
    50: '#fdf2f8',
    100: '#fce7f3',
    200: '#fbcfe8',
    300: '#f9a8d4',
    400: '#f472b6',
    500: '#ec4899',
    600: '#db2777',
    700: '#be185d',
    800: '#9d174d',
    900: '#831843',
  },
  // Accent - Rose Gold
  accent: {
    gold: '#d4a574',
    rose: '#f4a5c7',
    cream: '#fef3e2',
  },
  // Background - Dark Elegant
  bg: {
    deep: '#0f0a1a',
    surface: 'rgba(255, 255, 255, 0.05)',
    elevated: 'rgba(255, 255, 255, 0.08)',
  },
  // Glassmorphism
  glass: {
    bg: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.15)',
    hover: 'rgba(255, 255, 255, 0.12)',
  },
};

// Animation timing
export const TIMING = {
  fast: 0.2,
  normal: 0.4,
  slow: 0.8,
  verySlow: 1.2,
};

// Animation easing
export const EASING = {
  smooth: [0.4, 0, 0.2, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
  dramatic: [0.83, 0, 0.17, 1],
};

// Particle presets
export const PARTICLE_PRESETS = {
  stars: {
    particles: {
      color: { value: ['#ffffff', '#f4a5c7', '#d4a574'] },
      move: { enable: true, speed: 0.5, random: true },
      number: { value: 100 },
      opacity: { value: { min: 0.3, max: 1 }, animation: { enable: true, speed: 0.5 } },
      size: { value: { min: 1, max: 3 } },
    },
  },
  hearts: {
    particles: {
      color: { value: '#ec4899' },
      move: { enable: true, speed: 2, direction: 'top' as const },
      number: { value: 20 },
      opacity: { value: { min: 0.5, max: 1 } },
      shape: { type: 'heart' },
      size: { value: { min: 10, max: 20 } },
    },
  },
  confetti: {
    particles: {
      color: { value: ['#ec4899', '#d4a574', '#f4a5c7', '#ffffff'] },
      move: { enable: true, speed: 6, direction: 'bottom' as const, random: true },
      number: { value: 50 },
      opacity: { value: 1 },
      rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 10 } },
      shape: { type: ['circle', 'square'] },
      size: { value: { min: 5, max: 10 } },
    },
  },
};

// Admin settings
export const ADMIN_CONFIG = {
  sessionDuration: 24 * 60 * 60 * 1000, // 24 hours
  defaultPassword: 'recap2025',
};

// Media settings
export const MEDIA_CONFIG = {
  maxFileSize: 100 * 1024 * 1024, // 100MB
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  allowedVideoTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
  uploadDir: 'uploads',
};
