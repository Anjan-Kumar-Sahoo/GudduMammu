import React, { Component, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAPTER_PALETTES } from '../config/theme';
import { SCENE_CAMERA_PRESETS } from '../config/scenes';
import { useWedding } from '../store/WeddingContext';
import { getDprForQuality } from '../utilities/performance';
import { AtmosphericSky } from './shared/AtmosphericSky';
import { GoldenGatewayScene } from './GoldenGatewayScene';
import {
  HaldiCourtyardScene,
  ReceptionGardenScene,
  TraditionsJourneyScene,
  WelcomeCourtyardScene,
  WeddingMandapScene,
} from './ChapterScenes';

interface PersistentStageProps {
  isOpeningGateway?: boolean;
  haldiBurst?: boolean;
  onHaldiBowlClick?: () => void;
  traditionStage?: 0 | 1 | 2;
  weddingBlessingActive?: boolean;
}

const SKY_PRESETS = {
  opening: {
    topColor: '#2B1121',
    midColor: '#7A353B',
    bottomColor: '#E5AE72',
    sunColor: '#FFD07B',
    sunElevation: 0.14,
    isTwilight: true,
  },
  welcome: {
    topColor: '#F3D8B6',
    midColor: '#FCECD2',
    bottomColor: '#FFF7EA',
    sunColor: '#FFE09E',
    sunElevation: 0.28,
    isTwilight: false,
  },
  story: {
    topColor: '#EBD3B5',
    midColor: '#F6E4CE',
    bottomColor: '#FFF8ED',
    sunColor: '#F3D299',
    sunElevation: 0.3,
    isTwilight: false,
  },
  events: {
    topColor: '#EBC89D',
    midColor: '#F5DEC0',
    bottomColor: '#FFF5E6',
    sunColor: '#FFC985',
    sunElevation: 0.26,
    isTwilight: false,
  },
  families: {
    topColor: '#ECD2B3',
    midColor: '#F5E1C8',
    bottomColor: '#FFF8EE',
    sunColor: '#F2CE96',
    sunElevation: 0.3,
    isTwilight: false,
  },
  'family-tree': {
    topColor: '#E7D5BC',
    midColor: '#F5E8D5',
    bottomColor: '#FFF9F0',
    sunColor: '#F0D5A2',
    sunElevation: 0.32,
    isTwilight: false,
  },
  haldi: {
    topColor: '#D97C2B',
    midColor: '#F4B14A',
    bottomColor: '#FFEBA8',
    sunColor: '#FFD15C',
    sunElevation: 0.22,
    isTwilight: false,
  },
  traditions: {
    topColor: '#C46858',
    midColor: '#F3C6A2',
    bottomColor: '#FFF5E5',
    sunColor: '#FFD494',
    sunElevation: 0.18,
    isTwilight: false,
  },
  wedding: {
    topColor: '#220D1A',
    midColor: '#581C2C',
    bottomColor: '#A72B30',
    sunColor: '#E4A052',
    sunElevation: 0.12,
    isTwilight: true,
  },
  reception: {
    topColor: '#B8DDD1',
    midColor: '#EFE4CE',
    bottomColor: '#FFF9EF',
    sunColor: '#FFF2CC',
    sunElevation: 0.45,
    isTwilight: false,
  },
  gallery: {
    topColor: '#EAD2B5',
    midColor: '#F6E5CE',
    bottomColor: '#FFF9F0',
    sunColor: '#FFE8B6',
    sunElevation: 0.35,
    isTwilight: false,
  },
} as const;

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const CameraParallaxRig: React.FC<{
  mode:
    | 'opening'
    | 'welcome'
    | 'story'
    | 'events'
    | 'families'
    | 'family-tree'
    | 'haldi'
    | 'traditions'
    | 'wedding'
    | 'reception'
    | 'gallery';
}> = ({ mode }) => {
  const preset = SCENE_CAMERA_PRESETS[mode];

  useFrame((state, delta) => {
    if (mode === 'opening' || mode === 'traditions') return;
    const targetX = preset.position[0] + state.pointer.x * 0.45;
    const targetY = preset.position[1] + state.pointer.y * 0.25;
    const targetZ = preset.position[2];

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetX,
      delta * 2.2
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetY,
      delta * 2.2
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetZ,
      delta * 2.2
    );
    state.camera.lookAt(...preset.target);
  });

  return null;
};

const LightweightBackdrop: React.FC<{
  skyTop: string;
  skyBottom: string;
}> = ({ skyTop, skyBottom }) => (
  <div
    className="pointer-events-none fixed inset-0 z-0 transition-colors duration-700"
    style={{
      background: `radial-gradient(circle at 50% 35%, ${skyBottom} 0%, ${skyTop} 100%)`,
    }}
    aria-hidden="true"
  >
    <svg
      className="h-full w-full opacity-25"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <path
        d="M120 600 L120 260 Q120 80 400 60 Q680 80 680 260 L680 600"
        stroke="#C5A059"
        strokeWidth="2.5"
      />
      <path
        d="M180 600 L180 280 Q180 130 400 112 Q620 130 620 280 L620 600"
        stroke="#C5A059"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle cx="400" cy="300" r="140" stroke="#C5A059" strokeWidth="0.8" />
    </svg>
  </div>
);

export const PersistentStage: React.FC<PersistentStageProps> = ({
  isOpeningGateway = false,
  haldiBurst = false,
  onHaldiBowlClick,
  traditionStage = 0,
  weddingBlessingActive = false,
}) => {
  const { activeChapter, hasOpenedGateway, qualityTier } = useWedding();
  const [contextLost, setContextLost] = useState(false);

  const palette = CHAPTER_PALETTES[activeChapter];
  const sceneMode =
    !hasOpenedGateway && activeChapter === 'welcome' ? 'opening' : activeChapter;
  const sky = SKY_PRESETS[sceneMode];

  const particleCount =
    qualityTier === 'high' ? 68 : qualityTier === 'balanced' ? 36 : 0;

  useEffect(() => {
    setContextLost(false);
  }, [qualityTier]);

  if (qualityTier === 'lightweight' || contextLost) {
    return (
      <LightweightBackdrop
        skyTop={palette.skyTop}
        skyBottom={palette.skyBottom}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 transition-colors duration-700"
      style={{
        background: `linear-gradient(180deg, ${palette.skyTop} 0%, ${palette.skyBottom} 100%)`,
      }}
    >
      <CanvasErrorBoundary
        fallback={
          <LightweightBackdrop
            skyTop={palette.skyTop}
            skyBottom={palette.skyBottom}
          />
        }
      >
        <Canvas
          dpr={getDprForQuality(qualityTier)}
          camera={{ position: [0, 2.2, 8.2], fov: 42 }}
          gl={{ antialias: qualityTier === 'high', powerPreference: 'default' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            gl.domElement.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
          style={{ touchAction: 'pan-y' }}
        >
          <AtmosphericSky {...sky} />
          <fog attach="fog" args={[palette.fogColor, 9, 28]} />
          <ambientLight color={palette.ambientLight} intensity={0.95} />
          <directionalLight
            color={palette.keyLight}
            position={[4, 8, 5]}
            intensity={1.45}
          />
          <CameraParallaxRig mode={sceneMode} />

          {sceneMode === 'opening' && (
            <GoldenGatewayScene
              isOpening={isOpeningGateway}
              particleCount={particleCount}
            />
          )}
          {sceneMode === 'welcome' && (
            <WelcomeCourtyardScene particleCount={particleCount} />
          )}
          {sceneMode === 'haldi' && (
            <HaldiCourtyardScene
              particleCount={particleCount}
              haldiBurst={haldiBurst}
              onBowlClick={onHaldiBowlClick}
            />
          )}
          {sceneMode === 'traditions' && (
            <TraditionsJourneyScene
              particleCount={particleCount}
              activeStage={traditionStage}
            />
          )}
          {sceneMode === 'wedding' && (
            <WeddingMandapScene
              particleCount={particleCount}
              blessingActive={weddingBlessingActive}
            />
          )}
          {sceneMode === 'reception' && (
            <ReceptionGardenScene particleCount={particleCount} />
          )}
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
