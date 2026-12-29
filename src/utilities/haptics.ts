import { WEDDING_CONFIG } from '../config/wedding';

export function triggerSubtleHaptic(pattern: number | number[] = 12): void {
  if (!WEDDING_CONFIG.features.hapticsEnabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported haptic calls
    }
  }
}
