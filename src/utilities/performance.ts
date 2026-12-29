import type { QualityTier } from '../types/wedding';

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectOptimalQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'balanced';
  if (!isWebGLAvailable() || prefersReducedMotion()) {
    return 'lightweight';
  }

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };

  if (nav.connection?.saveData) {
    return 'lightweight';
  }

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const isSmallScreen = window.innerWidth < 768;

  if (cores <= 2 || memory <= 2) {
    return 'lightweight';
  }

  if (isSmallScreen || cores <= 4 || memory <= 4) {
    return 'balanced';
  }

  return 'high';
}

export function getDprForQuality(tier: QualityTier): [number, number] {
  switch (tier) {
    case 'high':
      return [1, 2];
    case 'balanced':
      return [1, 1.5];
    case 'lightweight':
      return [1, 1];
  }
}
