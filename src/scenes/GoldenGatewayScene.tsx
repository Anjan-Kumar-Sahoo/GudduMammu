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

interface GoldenGatewaySceneProps {
  isOpening: boolean;
  particleCount: number;
}

export const GoldenGatewayScene: React.FC<GoldenGatewaySceneProps> = ({
  isOpening,
  particleCount,
}) => {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const targetAngle = isOpening ? -Math.PI * 0.64 : 0;
    const speed = 2.4;

    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        targetAngle,
        delta * speed
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        -targetAngle,
        delta * speed
      );
    }
    if (glowRef.current) {
      const targetIntensity = isOpening ? 9.5 : 2.8;
      glowRef.current.intensity = THREE.MathUtils.lerp(
        glowRef.current.intensity,
        targetIntensity,
        delta * 2.0
      );
    }

    const targetZ = isOpening ? 1.6 : 8.5;
    const targetY = isOpening ? 1.95 : 2.15;
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetZ,
      delta * 1.4
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetY,
      delta * 1.4
    );
    state.camera.lookAt(0, 1.9, -2);
  });

  return (
    <group>
      <JhotiCourtyardFloor
        baseColor="#E5CAA4"
        patternColor="#FFF8EB"
        accentColor="#C5A059"
      />

      {/* Ceremonial Maroon Runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 2.2]}>
        <planeGeometry args={[2.3, 10]} />
        <meshStandardMaterial color="#651D32" roughness={0.75} />
      </mesh>

      {/* Main Carved Kalinga Gateway Arch */}
      <CarvedKalingaArch
        position={[0, 0, 0]}
        width={4.6}
        height={4.3}
        color="#DFC39D"
        trimColor="#C5A059"
      />

      {/* Flanking Courtyard Pillars */}
      <SandstonePillar position={[-3.6, 0, -1.4]} height={3.8} />
      <SandstonePillar position={[3.6, 0, -1.4]} height={3.8} />

      {/* Marigold Torans */}
      <MarigoldGarland start={[-1.9, 3.6, 0.35]} end={[0, 3.45, 0.38]} sag={0.32} />
      <MarigoldGarland start={[0, 3.45, 0.38]} end={[1.9, 3.6, 0.35]} sag={0.32} />

      {/* Left Royal Door */}
      <group ref={leftDoorRef} position={[-1.62, 0, 0.06]}>
        <mesh position={[0.8, 1.85, 0]}>
          <boxGeometry args={[1.58, 3.65, 0.14]} />
          <meshStandardMaterial color="#581C2C" roughness={0.5} />
        </mesh>
        <mesh position={[0.8, 1.85, 0.09]}>
          <boxGeometry args={[1.22, 3.05, 0.04]} />
          <meshStandardMaterial
            color="#C5A059"
            metalness={0.85}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[1.4, 1.8, 0.14]}>
          <torusGeometry args={[0.12, 0.025, 8, 20]} />
          <meshStandardMaterial color="#E2B850" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* Right Royal Door */}
      <group ref={rightDoorRef} position={[1.62, 0, 0.06]}>
        <mesh position={[-0.8, 1.85, 0]}>
          <boxGeometry args={[1.58, 3.65, 0.14]} />
          <meshStandardMaterial color="#581C2C" roughness={0.5} />
        </mesh>
        <mesh position={[-0.8, 1.85, 0.09]}>
          <boxGeometry args={[1.22, 3.05, 0.04]} />
          <meshStandardMaterial
            color="#C5A059"
            metalness={0.85}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[-1.4, 1.8, 0.14]}>
          <torusGeometry args={[0.12, 0.025, 8, 20]} />
          <meshStandardMaterial color="#E2B850" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* Sacred Kalash Flankers */}
      <SacredKalash position={[-2.2, 0, 0.9]} scale={0.95} />
      <SacredKalash position={[2.2, 0, 0.9]} scale={0.95} />

      {/* Hanging Brass Lanterns */}
      <BrassLantern position={[-2.8, 3.4, 0.5]} scale={0.95} />
      <BrassLantern position={[2.8, 3.4, 0.5]} scale={0.95} />

      <pointLight
        ref={glowRef}
        position={[0, 2.2, -1.8]}
        color="#FFD27D"
        intensity={2.8}
        distance={16}
      />

      <GoldenEmbers count={Math.max(0, Math.floor(particleCount * 0.8))} />
      <InstancedPetals
        count={particleCount}
        color="#F49B26"
        secondaryColor="#FFD9A0"
        burstActive={isOpening}
      />
    </group>
  );
};
