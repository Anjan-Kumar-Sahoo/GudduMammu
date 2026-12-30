import React, { useEffect, useRef } from 'react';
import { useWedding } from '../store/WeddingContext';
import type { ChapterSlug } from '../types/wedding';
import { RoyalToranBanner } from '../components/decorative/SacredEmblems';

interface AtmosphereTheme {
  gradient: string;
  vignette: string;
  ornamentColor: string;
  petalColors: string[];
  dustColor: string;
  dark: boolean;
}

const ATMOSPHERE_THEMES: Record<ChapterSlug | 'opening', AtmosphereTheme> = {
  opening: {
    gradient:
      'radial-gradient(ellipse at 50% 30%, #4A1B2E 0%, #2B0F1C 58%, #18070F 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(12, 4, 8, 0.55) 100%)',
    ornamentColor: '#D8B46A',
    petalColors: ['rgba(232, 186, 165, 0.45)', 'rgba(216, 180, 106, 0.4)'],
    dustColor: '255, 224, 150',
    dark: true,
  },
  welcome: {
    gradient:
      'radial-gradient(ellipse at 50% 18%, #FFFDF8 0%, #FAF0DE 52%, #EEDDC1 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(150, 104, 61, 0.14) 100%)',
    ornamentColor: '#C5A059',
    petalColors: ['rgba(232, 186, 165, 0.5)', 'rgba(197, 160, 89, 0.35)'],
    dustColor: '197, 160, 89',
    dark: false,
  },
  story: {
    gradient:
      'radial-gradient(ellipse at 50% 18%, #FFFDF8 0%, #F9EDDA 52%, #EBD7B8 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 54%, rgba(168, 45, 45, 0.11) 100%)',
    ornamentColor: '#A82D2D',
    petalColors: ['rgba(197, 160, 89, 0.42)', 'rgba(168, 45, 45, 0.22)'],
    dustColor: '197, 160, 89',
    dark: false,
  },
  events: {
    gradient:
      'radial-gradient(ellipse at 50% 20%, #FFF9EC 0%, #F8E5C3 52%, #EBC796 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(88, 28, 44, 0.14) 100%)',
    ornamentColor: '#C5A059',
    petalColors: ['rgba(231, 172, 36, 0.42)', 'rgba(168, 45, 45, 0.28)'],
    dustColor: '205, 160, 82',
    dark: false,
  },
  families: {
    gradient:
      'radial-gradient(ellipse at 50% 18%, #FFFDF9 0%, #F7E8D2 52%, #E8D0B0 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 54%, rgba(88, 28, 44, 0.13) 100%)',
    ornamentColor: '#581C2C',
    petalColors: ['rgba(216, 180, 106, 0.4)', 'rgba(168, 45, 45, 0.22)'],
    dustColor: '197, 160, 89',
    dark: false,
  },
  'family-tree': {
    gradient:
      'radial-gradient(ellipse at 50% 18%, #FFFDF9 0%, #F4E9D6 54%, #E3D7C0 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 54%, rgba(23, 76, 67, 0.12) 100%)',
    ornamentColor: '#174C43',
    petalColors: ['rgba(197, 160, 89, 0.36)', 'rgba(23, 76, 67, 0.18)'],
    dustColor: '197, 160, 89',
    dark: false,
  },
  haldi: {
    gradient:
      'radial-gradient(ellipse at 50% 20%, #FFF9E4 0%, #FCE9B5 48%, #F2CA74 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(168, 91, 53, 0.18) 100%)',
    ornamentColor: '#B87228',
    petalColors: ['rgba(244, 155, 38, 0.5)', 'rgba(231, 172, 36, 0.45)'],
    dustColor: '231, 172, 36',
    dark: false,
  },
  traditions: {
    gradient:
      'radial-gradient(ellipse at 50% 20%, #FFF8EE 0%, #F8DFC6 52%, #EBC3A0 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(164, 60, 50, 0.14) 100%)',
    ornamentColor: '#A43C32',
    petalColors: ['rgba(243, 198, 162, 0.55)', 'rgba(164, 60, 50, 0.32)'],
    dustColor: '203, 167, 124',
    dark: false,
  },
  wedding: {
    gradient:
      'radial-gradient(ellipse at 50% 28%, #5D1C31 0%, #3A1222 55%, #200913 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(15, 5, 10, 0.55) 100%)',
    ornamentColor: '#D8B46A',
    petalColors: ['rgba(167, 43, 48, 0.5)', 'rgba(255, 240, 215, 0.42)'],
    dustColor: '240, 195, 110',
    dark: true,
  },
  reception: {
    gradient:
      'radial-gradient(ellipse at 50% 18%, #FFFCF6 0%, #F4E8D4 55%, #DFEADf 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(32, 91, 76, 0.14) 100%)',
    ornamentColor: '#205B4C',
    petalColors: ['rgba(232, 186, 165, 0.5)', 'rgba(255, 249, 239, 0.65)'],
    dustColor: '201, 155, 133',
    dark: false,
  },
  gallery: {
    gradient:
      'radial-gradient(ellipse at 50% 18%, #FFFDF8 0%, #F8EBD8 52%, #EAD5B6 100%)',
    vignette:
      'radial-gradient(ellipse at 50% 50%, transparent 54%, rgba(88, 28, 44, 0.12) 100%)',
    ornamentColor: '#A82D2D',
    petalColors: ['rgba(197, 160, 89, 0.42)', 'rgba(168, 45, 45, 0.25)'],
    dustColor: '197, 160, 89',
    dark: false,
  },
};

interface LuxuryAtmosphereProps {
  burstActive?: boolean;
}

/**
 * Serene, VIP luxury atmospheric backdrop:
 * - Velvety radial silk gradients per chapter
 * - Subtle fine-art linen texture
 * - Delicate breathing SVG Jhoti mandala & royal arch watermark
 * - Silky-smooth Canvas2D drifting gold dust & translucent floral petals
 */
export const LuxuryAtmosphere: React.FC<LuxuryAtmosphereProps> = ({
  burstActive = false,
}) => {
  const { activeChapter, hasOpenedGateway, qualityTier, reducedMotion } =
    useWedding();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef(burstActive);

  useEffect(() => {
    burstRef.current = burstActive;
  }, [burstActive]);

  const mode =
    !hasOpenedGateway && activeChapter === 'welcome' ? 'opening' : activeChapter;
  const theme = ATMOSPHERE_THEMES[mode];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion || qualityTier === 'lightweight') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const dustCount = qualityTier === 'high' ? 38 : 20;
    const petalCount = qualityTier === 'high' ? 18 : 10;

    const dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.9,
      vy: -(0.12 + Math.random() * 0.25),
      vx: (Math.random() - 0.5) * 0.16,
      alpha: 0.15 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    const petals = Array.from({ length: petalCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 7,
      vy: 0.28 + Math.random() * 0.42,
      swayAmp: 0.25 + Math.random() * 0.45,
      swayFreq: 0.008 + Math.random() * 0.012,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.014,
      phase: i * 1.3,
      color: theme.petalColors[i % theme.petalColors.length],
    }));

    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);
      const boost = burstRef.current ? 2.4 : 1;

      // Soft drifting golden dust motes
      for (const d of dust) {
        d.y += d.vy * boost;
        d.x += d.vx + Math.sin(frame * 0.01 + d.phase) * 0.08;
        if (d.y < -10) {
          d.y = height + 10;
          d.x = Math.random() * width;
        }
        const twinkle = d.alpha * (0.65 + 0.35 * Math.sin(frame * 0.025 + d.phase));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.dustColor}, ${twinkle})`;
        ctx.fill();
      }

      // Delicate translucent floating petals
      for (const p of petals) {
        p.y += p.vy * boost;
        p.x += Math.sin(frame * p.swayFreq + p.phase) * p.swayAmp;
        p.rot += p.vRot * boost;
        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(
          p.size * 0.9,
          -p.size * 0.5,
          p.size * 0.75,
          p.size * 0.85,
          0,
          p.size
        );
        ctx.bezierCurveTo(
          -p.size * 0.75,
          p.size * 0.85,
          -p.size * 0.9,
          -p.size * 0.5,
          0,
          -p.size
        );
        ctx.fill();
        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, qualityTier, reducedMotion]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-1000"
      style={{ background: theme.gradient }}
      aria-hidden="true"
    >
      {/* Subtle luxury paper grain texture */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(62,41,36,0.9) 0.5px, transparent 0.5px)',
          backgroundSize: '14px 14px',
        }}
      />

      {/* Delicate Breathing Jhoti Mandala Watermark */}
      <svg
        viewBox="0 0 800 800"
        className="absolute left-1/2 top-1/2 h-[115vmin] w-[115vmin] -translate-x-1/2 -translate-y-1/2 opacity-[0.11] animate-[spin_140s_linear_infinite]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="400"
          cy="400"
          r="360"
          stroke={theme.ornamentColor}
          strokeWidth="0.9"
          strokeDasharray="4 8"
        />
        <circle
          cx="400"
          cy="400"
          r="310"
          stroke={theme.ornamentColor}
          strokeWidth="1.1"
        />
        <circle
          cx="400"
          cy="400"
          r="210"
          stroke={theme.ornamentColor}
          strokeWidth="0.8"
        />
        {Array.from({ length: 16 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 22.5} 400 400)`}>
            <path
              d="M400 90 C426 155 426 215 400 285 C374 215 374 155 400 90 Z"
              stroke={theme.ornamentColor}
              strokeWidth="0.95"
            />
            <circle cx="400" cy="68" r="3" fill={theme.ornamentColor} />
          </g>
        ))}
      </svg>

      {/* Fine-Line Royal Arch Framing Silhouette */}
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.16]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M120 820 L120 260 Q120 68 600 44 Q1080 68 1080 260 L1080 820"
          stroke={theme.ornamentColor}
          strokeWidth="1.4"
        />
        <path
          d="M148 820 L148 274 Q148 92 600 68 Q1052 92 1052 274 L1052 820"
          stroke={theme.ornamentColor}
          strokeWidth="0.7"
          strokeDasharray="5 7"
        />
      </svg>

      {/* Silky Ambient Dust & Petal Canvas */}
      {!reducedMotion && qualityTier !== 'lightweight' && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}

      {/* Traditional Mango Leaf & Marigold Toran Frame */}
      <RoyalToranBanner dark={theme.dark} />

      {/* Warm Flickering Diya Ambient Glows */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-52 w-52 rounded-full blur-3xl animate-pulse"
        style={{
          background: theme.dark
            ? 'radial-gradient(circle, rgba(228,160,82,0.28) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(231,172,36,0.22) 0%, transparent 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-52 w-52 rounded-full blur-3xl animate-pulse"
        style={{
          background: theme.dark
            ? 'radial-gradient(circle, rgba(228,160,82,0.28) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(231,172,36,0.22) 0%, transparent 70%)',
        }}
      />

      {/* Soft Vignette */}
      <div className="absolute inset-0" style={{ background: theme.vignette }} />
    </div>
  );
};
