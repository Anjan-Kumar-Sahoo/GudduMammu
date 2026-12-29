import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createGlowSpriteTexture,
  createJhotiFloorTexture,
  createPetalTexture,
  createSandstoneTexture,
} from './proceduralTextures';

interface InstancedPetalsProps {
  count?: number;
  color?: string;
  secondaryColor?: string;
  area?: [number, number, number];
  speed?: number;
  burstActive?: boolean;
}

export const InstancedPetals: React.FC<InstancedPetalsProps> = ({
  count = 55,
  color = '#F49B26',
  secondaryColor = '#E7AC24',
  area = [14, 8, 12],
  speed = 0.38,
  burstActive = false,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const petalTex = useMemo(() => createPetalTexture(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * area[0],
      y: Math.random() * area[1],
      z: (Math.random() - 0.5) * area[2],
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      speedY: (0.25 + Math.random() * 0.45) * speed,
      swayFreq: 0.6 + Math.random() * 0.9,
      swayAmp: 0.2 + Math.random() * 0.4,
      scale: 0.14 + Math.random() * 0.12,
      phase: i * 0.7,
      isSecondary: i % 3 === 0,
    }));
  }, [count, area, speed]);

  const colors = useMemo(() => {
    const c1 = new THREE.Color(color);
    const c2 = new THREE.Color(secondaryColor);
    return { c1, c2 };
  }, [color, secondaryColor]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const boost = burstActive ? 2.2 : 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.speedY * delta * boost;
      if (p.y < -1.5) {
        p.y = area[1];
        p.x = (Math.random() - 0.5) * area[0];
      }
      const swayX = Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      dummy.position.set(p.x + swayX, p.y, p.z);
      dummy.rotation.set(
        p.rotX + t * 0.6,
        p.rotY + t * 0.8,
        p.rotZ + Math.sin(t + p.phase) * 0.5
      );
      const s = p.scale * (burstActive ? 1.3 : 1);
      dummy.scale.set(s, s * 1.15, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, p.isSecondary ? colors.c2 : colors.c1);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={petalTex}
        transparent
        alphaTest={0.08}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
};

export const GoldenEmbers: React.FC<{
  count?: number;
  color?: string;
  area?: [number, number, number];
}> = ({ count = 40, color = '#FFE29A', area = [14, 7, 12] }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const glowTex = useMemo(() => createGlowSpriteTexture(), []);

  const motes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * area[0],
        y: Math.random() * area[1] - 0.5,
        z: (Math.random() - 0.5) * area[2],
        speed: 0.12 + Math.random() * 0.22,
        scale: 0.18 + Math.random() * 0.28,
        phase: i * 1.13,
      })),
    [count, area]
  );

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y += m.speed * delta;
      if (m.y > area[1]) {
        m.y = -0.5;
        m.x = (Math.random() - 0.5) * area[0];
      }
      const pulse = 0.75 + Math.sin(t * 2.1 + m.phase) * 0.25;
      dummy.position.set(
        m.x + Math.sin(t * 0.6 + m.phase) * 0.25,
        m.y,
        m.z
      );
      dummy.quaternion.copy(state.camera.quaternion);
      dummy.scale.setScalar(m.scale * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={glowTex}
        color={color}
        transparent
        opacity={0.78}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
};

export const CarvedKalingaArch: React.FC<{
  position?: [number, number, number];
  width?: number;
  height?: number;
  color?: string;
  trimColor?: string;
}> = ({
  position = [0, 0, 0],
  width = 4.6,
  height = 4.2,
  color = '#DFC39D',
  trimColor = '#C5A059',
}) => {
  const sandstoneTex = useMemo(() => createSandstoneTexture(color), [color]);

  const archGeometry = useMemo(() => {
    const hw = width / 2;
    const innerW = hw - 0.55;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, height);
    shape.lineTo(hw, height);
    shape.lineTo(hw, 0);
    shape.lineTo(innerW, 0);
    shape.lineTo(innerW, height * 0.62);
    // Cusped Indian palace arch curve
    shape.bezierCurveTo(
      innerW * 0.9,
      height * 0.85,
      innerW * 0.35,
      height * 0.88,
      0,
      height * 0.94
    );
    shape.bezierCurveTo(
      -innerW * 0.35,
      height * 0.88,
      -innerW * 0.9,
      height * 0.85,
      -innerW,
      height * 0.62
    );
    shape.lineTo(-innerW, 0);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
  }, [width, height]);

  return (
    <group position={position}>
      <mesh geometry={archGeometry} position={[0, 0, -0.22]}>
        <meshStandardMaterial
          map={sandstoneTex}
          roughness={0.72}
          metalness={0.05}
        />
      </mesh>
      {/* Gold Crown Crest */}
      <mesh position={[0, height + 0.14, 0]}>
        <boxGeometry args={[width + 0.25, 0.14, 0.56]} />
        <meshStandardMaterial
          color={trimColor}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>
      {/* Temple Kalash Finial */}
      <mesh position={[0, height + 0.38, 0]}>
        <coneGeometry args={[0.16, 0.36, 12]} />
        <meshStandardMaterial
          color={trimColor}
          metalness={0.88}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

export const JhotiCourtyardFloor: React.FC<{
  baseColor?: string;
  patternColor?: string;
  accentColor?: string;
}> = ({
  baseColor = '#E7D1B1',
  patternColor = '#FFF9EF',
  accentColor = '#C5A059',
}) => {
  const floorTex = useMemo(
    () => createJhotiFloorTexture(baseColor, patternColor, accentColor),
    [baseColor, patternColor, accentColor]
  );

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color={baseColor} roughness={0.82} />
      </mesh>
      {/* Sacred Jhoti Mandala Centerpiece */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.2]}>
        <circleGeometry args={[3.8, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.75} />
      </mesh>
    </group>
  );
};

export const BrassLantern: React.FC<{
  position: [number, number, number];
  scale?: number;
  glowColor?: string;
}> = ({ position, scale = 1, glowColor = '#FFB84D' }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.z = Math.sin(t * 1.1 + position[0]) * 0.04;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.9, 6]} />
        <meshStandardMaterial color="#96683D" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <coneGeometry args={[0.17, 0.14, 8]} />
        <meshStandardMaterial color="#C5A059" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.11, 0.09, 0.24, 8]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={2.0}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <coneGeometry args={[0.09, 0.12, 8]} />
        <meshStandardMaterial color="#96683D" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
};

export const SacredKalash: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.08, 16]} />
        <meshStandardMaterial color="#96683D" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.2, 16, 14]} />
        <meshStandardMaterial color="#C5A059" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.08, 16]} />
        <meshStandardMaterial color="#D1AF63" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshStandardMaterial color="#6B4423" roughness={0.85} />
      </mesh>
      {[0, 1, 2, 3, 4].map((idx) => {
        const angle = (idx / 5) * Math.PI * 2;
        return (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.12, 0.46, Math.sin(angle) * 0.12]}
            rotation={[0.5, -angle, 0.3]}
          >
            <boxGeometry args={[0.06, 0.16, 0.01]} />
            <meshStandardMaterial color="#174C43" roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

export const SandstonePillar: React.FC<{
  position: [number, number, number];
  height?: number;
  color?: string;
  goldTrim?: string;
}> = ({
  position,
  height = 3.8,
  color = '#DFC39D',
  goldTrim = '#C5A059',
}) => {
  const sandstoneTex = useMemo(() => createSandstoneTexture(color), [color]);

  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.62, 0.36, 0.62]} />
        <meshStandardMaterial map={sandstoneTex} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.39, 0]}>
        <boxGeometry args={[0.52, 0.06, 0.52]} />
        <meshStandardMaterial color={goldTrim} metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[0, height / 2 + 0.2, 0]}>
        <cylinderGeometry args={[0.19, 0.23, height - 0.6, 16]} />
        <meshStandardMaterial map={sandstoneTex} roughness={0.7} />
      </mesh>
      <mesh position={[0, height - 0.05, 0]}>
        <boxGeometry args={[0.58, 0.24, 0.58]} />
        <meshStandardMaterial color={goldTrim} metalness={0.8} roughness={0.26} />
      </mesh>
    </group>
  );
};

export const MarigoldGarland: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  sag?: number;
  count?: number;
  color?: string;
}> = ({ start, end, sag = 0.45, count = 15, color = '#F49B26' }) => {
  const beads = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; scale: number }> = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = THREE.MathUtils.lerp(start[0], end[0], t);
      const y =
        THREE.MathUtils.lerp(start[1], end[1], t) - Math.sin(t * Math.PI) * sag;
      const z = THREE.MathUtils.lerp(start[2], end[2], t);
      items.push({ pos: [x, y, z], scale: 0.075 + Math.sin(t * Math.PI) * 0.025 });
    }
    return items;
  }, [start, end, sag, count]);

  return (
    <group>
      {beads.map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <dodecahedronGeometry args={[b.scale, 1]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? '#E7AC24' : color}
            roughness={0.62}
          />
        </mesh>
      ))}
    </group>
  );
};
