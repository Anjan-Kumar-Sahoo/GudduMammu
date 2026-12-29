import * as THREE from 'three';

/**
 * Generates a soft, organic curved petal alpha + color texture via Canvas2D
 * so instanced petals look like real marigold, rose, and jasmine petals
 * rather than geometric spheres.
 */
export function createPetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(64, 56, 8, 64, 64, 56);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.65, 'rgba(255, 250, 240, 0.92)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(64, 10);
  ctx.bezierCurveTo(104, 24, 112, 86, 64, 116);
  ctx.bezierCurveTo(16, 86, 24, 24, 64, 10);
  ctx.closePath();
  ctx.fill();

  // Subtle petal vein
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.quadraticCurveTo(66, 64, 64, 110);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft glowing radial bokeh/diya spark texture.
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 252, 230, 1)');
  grad.addColorStop(0.25, 'rgba(255, 215, 120, 0.85)');
  grad.addColorStop(0.6, 'rgba(231, 172, 36, 0.25)');
  grad.addColorStop(1, 'rgba(231, 172, 36, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an Odia Jhoti-Chita inspired sacred floor mandala texture
 * for palace courtyards and wedding mandaps.
 */
export function createJhotiFloorTexture(
  baseColor = '#EAD7BA',
  patternColor = '#FFF9EF',
  accentColor = '#C5A059'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle stone grain
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(62,41,36,0.035)';
    ctx.fillRect(x, y, 2, 2);
  }

  const cx = 256;
  const cy = 256;

  // Concentric Jhoti rings
  ctx.strokeStyle = patternColor;
  ctx.lineWidth = 3;
  [70, 125, 185, 232].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 16-petal sacred lotus geometry
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = i % 2 === 0 ? patternColor : accentColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 70);
    ctx.quadraticCurveTo(22, 118, 0, 180);
    ctx.quadraticCurveTo(-22, 118, 0, 70);
    ctx.stroke();

    // Jhoti dots
    ctx.fillStyle = patternColor;
    ctx.beginPath();
    ctx.arc(0, 206, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates carved sandstone texture with subtle warmth & grain.
 */
export function createSandstoneTexture(baseHex = '#DFC39D'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle =
      y % 16 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(90,60,30,0.04)';
    ctx.fillRect(0, y, 256, 4);
  }

  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,248,235,0.08)' : 'rgba(110,75,45,0.07)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}
