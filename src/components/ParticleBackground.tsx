'use client';

import { useEffect, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import type { ISourceOptions } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';

interface ParticleBackgroundProps {
  preset?: 'stars' | 'hearts' | 'confetti' | 'sparkle';
  className?: string;
}

export default function ParticleBackground({ 
  preset = 'stars',
  className = '',
}: ParticleBackgroundProps) {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const getOptions = (): ISourceOptions => {
    const baseOptions: ISourceOptions = {
      fullScreen: false,
      background: {
        color: {
          value: 'transparent',
        },
      },
      fpsLimit: 60,
      detectRetina: true,
    };

    switch (preset) {
      case 'stars':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: ['#ffffff', '#f4a5c7', '#d4a574'],
            },
            move: {
              enable: true,
              speed: 0.3,
              direction: 'none',
              random: true,
              straight: false,
              outModes: {
                default: 'out',
              },
            },
            number: {
              value: 80,
              density: {
                enable: true,
              },
            },
            opacity: {
              value: { min: 0.2, max: 0.8 },
            },
            size: {
              value: { min: 1, max: 3 },
            },
          },
        };

      case 'hearts':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: ['#ec4899', '#f472b6', '#f9a8d4'],
            },
            move: {
              enable: true,
              speed: 2,
              direction: 'top',
              random: true,
              straight: false,
              outModes: {
                default: 'out',
              },
            },
            number: {
              value: 15,
            },
            opacity: {
              value: { min: 0.4, max: 0.8 },
            },
            shape: {
              type: 'circle',
            },
            size: {
              value: { min: 8, max: 16 },
            },
          },
        };

      case 'confetti':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: ['#ec4899', '#d4a574', '#f4a5c7', '#ffffff', '#a855f7'],
            },
            move: {
              enable: true,
              speed: 4,
              direction: 'bottom',
              random: true,
              straight: false,
              outModes: {
                default: 'out',
              },
              gravity: {
                enable: true,
                acceleration: 0.5,
              },
            },
            number: {
              value: 40,
            },
            opacity: {
              value: 1,
            },
            shape: {
              type: ['circle', 'square'],
            },
            size: {
              value: { min: 4, max: 8 },
            },
          },
        };

      case 'sparkle':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: ['#ffffff', '#fef3c7', '#d4a574'],
            },
            move: {
              enable: true,
              speed: 1,
              direction: 'none',
              random: true,
              outModes: {
                default: 'out',
              },
            },
            number: {
              value: 30,
            },
            opacity: {
              value: { min: 0, max: 1 },
            },
            size: {
              value: { min: 1, max: 4 },
            },
          },
        };

      default:
        return baseOptions;
    }
  };

  if (!init) {
    return null;
  }

  return (
    <Particles
      id={`particles-${preset}`}
      className={`absolute inset-0 pointer-events-none ${className}`}
      options={getOptions()}
    />
  );
}
