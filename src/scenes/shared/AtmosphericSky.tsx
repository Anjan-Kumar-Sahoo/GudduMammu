import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphericSkyProps {
  topColor: string;
  midColor: string;
  bottomColor: string;
  sunColor: string;
  sunElevation?: number;
  isTwilight?: boolean;
}

const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const skyFragmentShader = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uBottomColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uTime;
  uniform float uIsTwilight;

  varying vec3 vWorldPosition;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    vec3 sky = mix(uBottomColor, uMidColor, smoothstep(0.35, 0.62, h));
    sky = mix(sky, uTopColor, smoothstep(0.60, 0.95, h));

    // Warm sun / palace horizon glow
    float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
    sky += uSunColor * pow(sunAmt, 8.0) * 0.55;
    sky += uSunColor * pow(sunAmt, 42.0) * 0.65;

    // Subtle twilight stars when uIsTwilight > 0.5
    if (uIsTwilight > 0.5 && dir.y > 0.08) {
      vec2 starUv = floor(dir.xz / (dir.y + 0.25) * 90.0);
      float s = hash(starUv);
      if (s > 0.992) {
        float twinkle = 0.55 + 0.45 * sin(uTime * 2.2 + s * 100.0);
        sky += vec3(1.0, 0.92, 0.78) * twinkle * smoothstep(0.08, 0.45, dir.y);
      }
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export const AtmosphericSky: React.FC<AtmosphericSkyProps> = ({
  topColor,
  midColor,
  bottomColor,
  sunColor,
  sunElevation = 0.25,
  isTwilight = false,
}) => {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(topColor) },
      uMidColor: { value: new THREE.Color(midColor) },
      uBottomColor: { value: new THREE.Color(bottomColor) },
      uSunColor: { value: new THREE.Color(sunColor) },
      uSunDir: { value: new THREE.Vector3(0.2, sunElevation, -1.0).normalize() },
      uTime: { value: 0 },
      uIsTwilight: { value: isTwilight ? 1.0 : 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uTopColor.value.lerp(
      new THREE.Color(topColor),
      delta * 2.5
    );
    matRef.current.uniforms.uMidColor.value.lerp(
      new THREE.Color(midColor),
      delta * 2.5
    );
    matRef.current.uniforms.uBottomColor.value.lerp(
      new THREE.Color(bottomColor),
      delta * 2.5
    );
    matRef.current.uniforms.uSunColor.value.lerp(
      new THREE.Color(sunColor),
      delta * 2.5
    );
    matRef.current.uniforms.uSunDir.value.set(0.15, sunElevation, -1.0).normalize();
    matRef.current.uniforms.uIsTwilight.value = isTwilight ? 1.0 : 0.0;
  });

  return (
    <mesh scale={[45, 45, 45]}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={skyVertexShader}
        fragmentShader={skyFragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
};
