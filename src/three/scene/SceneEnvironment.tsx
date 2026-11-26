import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const SceneEnvironment: React.FC = () => {
  const cameraRigRef = useRef<THREE.Group>(null);

  // Very subtle, serene camera drift for spatial depth perception
  useFrame(({ clock }) => {
    if (!cameraRigRef.current) return;
    const t = clock.getElapsedTime() * 0.08;
    cameraRigRef.current.position.x = Math.sin(t) * 0.35;
    cameraRigRef.current.position.y = Math.cos(t * 0.7) * 0.2;
    cameraRigRef.current.rotation.y = Math.sin(t * 0.4) * 0.015;
  });

  return (
    <group ref={cameraRigRef}>
      {/* Deep atmospheric depth fog */}
      <fog attach="fog" args={['#090909', 14, 40]} />

      {/* Ambient Gallery Lighting: Soft baseline */}
      <ambientLight intensity={0.9} color="#1c1917" />

      {/* 1. KEY LIGHT: Sharp, crisp spotlight from top-left catching top & left bevels */}
      <directionalLight
        position={[-12, 14, 12]}
        intensity={2.2}
        color="#FFFFFF"
      />

      {/* 2. SIDE-GRAZING LIGHT: Crisp warm light striking the right-side extrusion faces */}
      <directionalLight
        position={[16, 2, 8]}
        intensity={1.8}
        color="#FFF4E6"
      />

      {/* 3. UNDER-FILL LIGHT: Rich Coca-Cola red uplight grazing the bottom bevels */}
      <directionalLight
        position={[-6, -10, 8]}
        intensity={1.5}
        color="#F40009"
      />

      {/* 4. SCULPTURAL RIM LIGHT: Top-back separation from deep dark gallery void */}
      <directionalLight
        position={[0, 16, -10]}
        intensity={1.1}
        color="#F7F4EE"
      />

      {/* 5. SOFT FRONT FILL: Gentle illumination preventing muddy shadows */}
      <directionalLight
        position={[0, 0, 15]}
        intensity={0.6}
        color="#E5E5E5"
      />
    </group>
  );
};
