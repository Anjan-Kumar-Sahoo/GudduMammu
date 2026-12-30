import type { ChapterSlug } from '../types/wedding';

export interface SceneCameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const SCENE_CAMERA_PRESETS: Record<
  ChapterSlug | 'opening',
  SceneCameraPreset
> = {
  opening: {
    position: [0, 2.1, 8.8],
    target: [0, 1.8, 0],
    fov: 42,
  },
  welcome: {
    position: [0, 2.4, 7.6],
    target: [0, 1.6, 0],
    fov: 42,
  },
  story: {
    position: [0, 2.3, 7.8],
    target: [0, 1.5, 0],
    fov: 42,
  },
  events: {
    position: [0, 2.4, 7.9],
    target: [0, 1.5, 0],
    fov: 43,
  },
  families: {
    position: [0, 2.3, 7.7],
    target: [0, 1.5, 0],
    fov: 42,
  },
  'family-tree': {
    position: [0, 2.3, 8.1],
    target: [0, 1.5, 0],
    fov: 44,
  },
  haldi: {
    position: [0, 2.3, 7.2],
    target: [0, 1.3, 0],
    fov: 44,
  },
  traditions: {
    position: [0, 2.2, 8.0],
    target: [0, 1.4, 0],
    fov: 44,
  },
  wedding: {
    position: [0, 2.5, 7.8],
    target: [0, 1.6, 0],
    fov: 42,
  },
  reception: {
    position: [0, 2.5, 8.2],
    target: [0, 1.5, 0],
    fov: 42,
  },
  gallery: {
    position: [0, 2.4, 8.0],
    target: [0, 1.5, 0],
    fov: 42,
  },
};

export const TRANSITION_CONCEPTS: Record<string, string> = {
  'opening->welcome': 'Carved 3D royal doors opening',
  'welcome->haldi': 'Golden marigold floral reveal',
  'haldi->traditions': 'Ornamental gateway with sunrise lighting',
  'traditions->wedding': 'Royal arch reveal with maroon and gold fabric',
  'wedding->reception': 'Rose petal transition into a bright garden',
  'reception->closing': 'Floral wreath forming around the S & S monogram',
};
