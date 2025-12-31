// Scene types
export interface Scene {
  id: number;
  title: string;
  date: string;
  media_type: 'photo' | 'video' | 'live_photo';
  media_url: string;
  caption: string | null;
  animation_style: 'fade' | 'slide' | 'zoom' | 'reveal';
  statistics: string | null;
  display_order: number;
  created_at: string;
}

export interface SceneStatistic {
  icon: string;
  label: string;
  value: string | number;
  suffix?: string;
}

export interface CreateSceneInput {
  title: string;
  date: string;
  media_type: 'photo' | 'video' | 'live_photo';
  media_url: string;
  caption?: string;
  animation_style?: 'fade' | 'slide' | 'zoom' | 'reveal';
  statistics?: SceneStatistic[];
}

export interface UpdateSceneInput extends Partial<CreateSceneInput> {
  id: number;
}

// Animation types
export type AnimationStyle = 'fade' | 'slide' | 'zoom' | 'reveal';

export interface AnimationPreset {
  initial: { opacity?: number; x?: number; y?: number; scale?: number; clipPath?: string };
  animate: { opacity?: number; x?: number; y?: number; scale?: number; clipPath?: string };
  exit: { opacity?: number; x?: number; y?: number; scale?: number; clipPath?: string };
  transition: { duration: number; ease: number[] };
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Admin types
export interface AdminSession {
  authenticated: boolean;
  expiresAt?: number;
}
