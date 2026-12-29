import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BrassLantern,
  CarvedKalingaArch,
  GoldenEmbers,
  InstancedPetals,
  JhotiCourtyardFloor,
  MarigoldGarland,
  SacredKalash,
  SandstonePillar,
} from './shared/OrnamentalElements';

/* 1. WELCOME COURTYARD */
export const WelcomeCourtyardScene: React.FC<{ particleCount: number }> = ({
  particleCount,
}) => {
  return (
    <group>
      <JhotiCourtyardFloor
        baseColor="#EFE0C6"
        patternColor="#FFFDF7"
        accentColor="#C5A059"
      />

      <CarvedKalingaArch
        position={[0, 0, -2.2]}
        width={5.8}
        height={4.3}
        color="#E3CAA7"
        trimColor="#C5A059"
      />

      <SandstonePillar position={[-4.2, 0, -1.2]} height={3.8} />
      <SandstonePillar position={[4.2, 0, -1.2]} height={3.8} />

      <MarigoldGarland start={[-2.6, 3.6, -1.9]} end={[0, 3.45, -1.9]} />
      <MarigoldGarland start={[0, 3.45, -1.9]} end={[2.6, 3.6, -1.9]} />

      <BrassLantern position={[-2.1, 3.2, -1.4]} />
      <BrassLantern position={[2.1, 3.2, -1.4]} />

      <SacredKalash position={[-1.4, 0, -1.1]} scale={1.05} />
      <SacredKalash position={[1.4, 0, -1.1]} scale={1.05} />

      <GoldenEmbers
        count={Math.max(0, Math.floor(particleCount * 0.75))}
        color="#FFE5A3"
      />
      <InstancedPetals
        count={particleCount}
        color="#E8BAA5"
        secondaryColor="#FFF6E7"
        speed={0.28}
      />
    </group>
  );
};

/* 2. HALDI COURTYARD */
export const HaldiCourtyardScene: React.FC<{
  particleCount: number;
  haldiBurst: boolean;
  onBowlClick?: () => void;
}> = ({ particleCount, haldiBurst, onBowlClick }) => {
  const bowlRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!bowlRef.current) return;
    const t = state.clock.elapsedTime;
    bowlRef.current.position.y = 0.42 + Math.sin(t * 1.8) * 0.025;
  });

  return (
    <group>
      <JhotiCourtyardFloor
        baseColor="#E6BD78"
        patternColor="#FFF3CE"
        accentColor="#A85B35"
      />

      <CarvedKalingaArch
        position={[0, 0, -2.0]}
        width={5.4}
        height={4.0}
        color="#E2B850"
        trimColor="#A85B35"
      />

      <SandstonePillar
        position={[-3.4, 0, -1.2]}
        height={3.6}
        color="#E2B850"
        goldTrim="#A85B35"
      />
      <SandstonePillar
        position={[3.4, 0, -1.2]}
        height={3.6}
        color="#E2B850"
        goldTrim="#A85B35"
      />

      <MarigoldGarland
        start={[-2.9, 3.4, -1.6]}
        end={[2.9, 3.4, -1.6]}
        sag={0.6}
        count={18}
      />
      <MarigoldGarland
        start={[-2.9, 2.7, -1.6]}
        end={[0, 2.3, -1.6]}
        sag={0.35}
      />
      <MarigoldGarland
        start={[0, 2.3, -1.6]}
        end={[2.9, 2.7, -1.6]}
        sag={0.35}
      />

      {/* Low ceremonial seating platform */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.98, 1.08, 0.24, 24]} />
        <meshStandardMaterial color="#A85B35" roughness={0.75} />
      </mesh>

      {/* Interactive Brass Haldi Bowl */}
      <group
        ref={bowlRef}
        position={[0, 0.42, 0.1]}
        onClick={(e) => {
          e.stopPropagation();
          onBowlClick?.();
        }}
      >
        <mesh>
          <sphereGeometry
            args={[0.4, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]}
          />
          <meshStandardMaterial
            color="#D1AF63"
            metalness={0.86}
            roughness={0.2}
            emissive={haldiBurst ? '#E7AC24' : '#000000'}
            emissiveIntensity={haldiBurst ? 0.65 : 0}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry
            args={[0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial color="#E7AC24" roughness={0.9} />
        </mesh>
      </group>

      <BrassLantern position={[-2.3, 3.1, -0.9]} glowColor="#FFD05B" />
      <BrassLantern position={[2.3, 3.1, -0.9]} glowColor="#FFD05B" />

      <GoldenEmbers
        count={Math.max(0, Math.floor(particleCount * 0.75))}
        color="#FFD966"
      />
      <InstancedPetals
        count={particleCount}
        color="#E7AC24"
        secondaryColor="#F49B26"
        burstActive={haldiBurst}
      />
    </group>
  );
};

/* 3. TRADITIONS JOURNEY (3 INTERCONNECTED GATEWAYS) */
export const TraditionsJourneyScene: React.FC<{
  particleCount: number;
  activeStage: 0 | 1 | 2;
}> = ({ particleCount, activeStage }) => {
  const targetX = activeStage === 0 ? -4.4 : activeStage === 1 ? 0 : 4.4;

  useFrame((state, delta) => {
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetX,
      delta * 2.2
    );
    state.camera.lookAt(targetX, 1.5, -1.4);
  });

  const stages: Array<{ x: number; accent: string }> = [
    { x: -4.4, accent: '#CBA77C' },
    { x: 0, accent: '#A43C32' },
    { x: 4.4, accent: '#416A48' },
  ];

  return (
    <group>
      <JhotiCourtyardFloor
        baseColor="#F0DEC2"
        patternColor="#FFF9EF"
        accentColor="#A43C32"
      />

      {stages.map((st, idx) => (
        <group key={idx} position={[st.x, 0, -1.4]}>
          <CarvedKalingaArch
            position={[0, 0, 0]}
            width={3.4}
            height={3.5}
            color="#D9BC96"
            trimColor={st.accent}
          />
          <MarigoldGarland
            start={[-1.2, 3.0, 0.28]}
            end={[1.2, 3.0, 0.28]}
            sag={0.28}
          />
          <SacredKalash position={[0, 0, 0.55]} scale={0.92} />
          <BrassLantern position={[-0.95, 2.75, 0.35]} scale={0.8} />
          <BrassLantern position={[0.95, 2.75, 0.35]} scale={0.8} />
        </group>
      ))}

      <GoldenEmbers
        count={Math.max(0, Math.floor(particleCount * 0.7))}
        color="#FFD6A5"
      />
      <InstancedPetals
        count={particleCount}
        color="#F3C6A2"
        secondaryColor="#A43C32"
        area={[16, 7, 10]}
        speed={0.25}
      />
    </group>
  );
};

/* 4. WEDDING MANDAP (CENTERPIECE) */
export const WeddingMandapScene: React.FC<{
  particleCount: number;
  blessingActive: boolean;
}> = ({ particleCount, blessingActive }) => {
  const mandapRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!mandapRef.current) return;
    const targetRotY = state.pointer.x * 0.14;
    mandapRef.current.rotation.y = THREE.MathUtils.lerp(
      mandapRef.current.rotation.y,
      targetRotY,
      0.04
    );
  });

  return (
    <group ref={mandapRef}>
      <JhotiCourtyardFloor
        baseColor="#4A1727"
        patternColor="#D1AF63"
        accentColor="#A72B30"
      />

      {/* Raised Sacred Mandap Platform */}
      <mesh position={[0, 0.18, -0.5]}>
        <boxGeometry args={[5.0, 0.36, 5.0]} />
        <meshStandardMaterial color="#D8B993" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.37, -0.5]}>
        <boxGeometry args={[4.5, 0.04, 4.5]} />
        <meshStandardMaterial color="#A72B30" roughness={0.65} />
      </mesh>

      {/* Carved Back Arch */}
      <CarvedKalingaArch
        position={[0, 0.38, -2.5]}
        width={4.6}
        height={3.9}
        color="#D8B993"
        trimColor="#D1AF63"
      />

      {/* 4 Carved Heritage Mandap Pillars */}
      <SandstonePillar position={[-2.05, 0.36, 1.55]} height={3.7} goldTrim="#D1AF63" />
      <SandstonePillar position={[2.05, 0.36, 1.55]} height={3.7} goldTrim="#D1AF63" />
      <SandstonePillar position={[-2.05, 0.36, -2.45]} height={3.7} goldTrim="#D1AF63" />
      <SandstonePillar position={[2.05, 0.36, -2.45]} height={3.7} goldTrim="#D1AF63" />

      {/* Maroon & Gold Mandap Roof Canopy */}
      <mesh position={[0, 4.18, -0.45]}>
        <boxGeometry args={[5.0, 0.32, 5.0]} />
        <meshStandardMaterial color="#651D32" roughness={0.55} />
      </mesh>
      <mesh position={[0, 4.5, -0.45]}>
        <coneGeometry args={[2.9, 0.9, 4]} />
        <meshStandardMaterial color="#A72B30" roughness={0.58} />
      </mesh>

      {/* Marigold & Jasmine Garlands */}
      <MarigoldGarland
        start={[-1.95, 3.85, 1.55]}
        end={[1.95, 3.85, 1.55]}
        sag={0.45}
        count={16}
      />
      <MarigoldGarland
        start={[-1.95, 3.55, 1.55]}
        end={[1.95, 3.55, 1.55]}
        sag={0.35}
        color="#FFF6E7"
        count={14}
      />

      <BrassLantern position={[-1.4, 3.4, 1.25]} glowColor="#E4A052" />
      <BrassLantern position={[1.4, 3.4, 1.25]} glowColor="#E4A052" />

      <SacredKalash position={[-1.35, 0.38, 1.15]} scale={0.95} />
      <SacredKalash position={[1.35, 0.38, 1.15]} scale={0.95} />

      <pointLight
        position={[0, 2.2, 0]}
        color="#E4A052"
        intensity={blessingActive ? 6.5 : 3.2}
        distance={14}
      />

      <GoldenEmbers
        count={Math.max(0, Math.floor(particleCount * 1.1))}
        color="#FFD27D"
      />
      <InstancedPetals
        count={particleCount}
        color="#A72B30"
        secondaryColor="#FFF6E7"
        burstActive={blessingActive}
        speed={0.32}
      />
    </group>
  );
};

/* 5. RECEPTION GARDEN (DAYLIGHT CELEBRATION) */
export const ReceptionGardenScene: React.FC<{ particleCount: number }> = ({
  particleCount,
}) => {
  const rippleRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!rippleRef.current) return;
    const t = state.clock.elapsedTime;
    const s = 1 + Math.sin(t * 1.4) * 0.08;
    rippleRef.current.scale.set(s, s, 1);
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial color="#1D5446" roughness={0.9} />
      </mesh>

      <JhotiCourtyardFloor
        baseColor="#FFF7EA"
        patternColor="#F1DEB9"
        accentColor="#C99B85"
      />

      <CarvedKalingaArch
        position={[0, 0, -2.1]}
        width={5.6}
        height={4.1}
        color="#F1DEB9"
        trimColor="#C99B85"
      />

      {/* Decorative Lotus Pond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.9]}>
        <circleGeometry args={[1.55, 32]} />
        <meshStandardMaterial color="#17675F" roughness={0.18} metalness={0.35} />
      </mesh>
      <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.9]}>
        <ringGeometry args={[0.72, 0.8, 32]} />
        <meshStandardMaterial color="#F1DEB9" transparent opacity={0.5} />
      </mesh>

      <SandstonePillar
        position={[-3.3, 0, -1.4]}
        height={3.8}
        color="#F1DEB9"
        goldTrim="#C99B85"
      />
      <SandstonePillar
        position={[3.3, 0, -1.4]}
        height={3.8}
        color="#F1DEB9"
        goldTrim="#C99B85"
      />

      <MarigoldGarland
        start={[-2.8, 3.6, -1.6]}
        end={[2.8, 3.6, -1.6]}
        sag={0.5}
        color="#E8BAA5"
        count={16}
      />

      <GoldenEmbers
        count={Math.max(0, Math.floor(particleCount * 0.7))}
        color="#FFF5D6"
      />
      <InstancedPetals
        count={particleCount}
        color="#E8BAA5"
        secondaryColor="#FFF9EF"
        speed={0.26}
      />
    </group>
  );
};
