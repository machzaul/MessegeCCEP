import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import gsap from 'gsap';
import { SpatialWordItem } from '../../types';
import {
  getOrCreateWordGeometry,
  getOrCreateWordMaterials,
} from '../geometry/TextGeometryManager';

interface WordObjectProps {
  item: SpatialWordItem;
  font: Font;
  isRecentlyAdded?: boolean;
}

export const WordObject: React.FC<WordObjectProps> = ({ item, font, isRecentlyAdded }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  // Subtle floating seed per item for serene, organic gallery movement
  const floatSeed = useRef({
    speed: 0.35 + (item.id % 4) * 0.08,
    offset: (item.id * 0.9) % (Math.PI * 2),
    amplitude: 0.025 + (item.id % 3) * 0.012,
  });

  // Get or create shared, centered 3D TextGeometry with extrusion & bevel
  const geometry = getOrCreateWordGeometry(item.contribution.word_text, font);

  // Get or create front lacquer material and deep side extrusion material
  const materials = getOrCreateWordMaterials(item.color);

  // Choreographed 3D Entrance Sequence for incoming contribution
  useEffect(() => {
    if (!groupRef.current) return;

    if (isRecentlyAdded) {
      // 1. Controlled Entry Point: In front of camera, centered with soft scale
      // Slight pitch & yaw tilt reveals the physical extrusion depth and beveled edges as it arrives!
      groupRef.current.position.set(
        item.position[0] * 0.35,
        item.position[1] * 0.35,
        item.position[2] + 4.2
      );
      groupRef.current.rotation.set(0.18, -0.22, 0.04);
      groupRef.current.scale.set(0.2, 0.2, 0.2);

      const tl = gsap.timeline();
      // 2. Scale expands smoothly with momentum
      tl.to(groupRef.current.scale, {
        x: item.scale * 1.22,
        y: item.scale * 1.22,
        z: item.scale * 1.22,
        duration: 0.6,
        ease: 'power2.out',
      });
      // 3. Smooth glide along depth axis toward assigned spatial coordinates
      tl.to(
        groupRef.current.position,
        {
          x: item.position[0],
          y: item.position[1],
          z: item.position[2],
          duration: 1.5,
          ease: 'power2.inOut',
        },
        '-=0.2'
      );
      // 4. Settle rotation cleanly to destination angle
      tl.to(
        groupRef.current.rotation,
        {
          x: item.rotation[0],
          y: item.rotation[1],
          z: item.rotation[2],
          duration: 1.4,
          ease: 'power3.out',
        },
        '-=1.2'
      );
      // 5. Settles naturally into resting scale
      tl.to(
        groupRef.current.scale,
        {
          x: item.scale,
          y: item.scale,
          z: item.scale,
          duration: 0.9,
          ease: 'power3.out',
        },
        '-=0.6'
      );
    } else {
      // Normal positioning transition for existing words
      gsap.to(groupRef.current.position, {
        x: item.position[0],
        y: item.position[1],
        z: item.position[2],
        duration: 0.8,
        ease: 'power2.out',
      });
      gsap.to(groupRef.current.rotation, {
        x: item.rotation[0],
        y: item.rotation[1],
        z: item.rotation[2],
        duration: 0.8,
        ease: 'power2.out',
      });
      gsap.to(groupRef.current.scale, {
        x: item.scale,
        y: item.scale,
        z: item.scale,
        duration: 0.8,
        ease: 'power2.out',
      });
    }
  }, [item.position, item.rotation, item.scale, isRecentlyAdded]);

  // Serene micro-ambient floating motion
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * floatSeed.current.speed + floatSeed.current.offset;
    groupRef.current.position.y = item.position[1] + Math.sin(t) * floatSeed.current.amplitude;
    groupRef.current.rotation.z = item.rotation[2] + Math.sin(t * 0.6) * 0.006;
  });

  const wordLength = item.contribution.word_text.length;
  const isForeground = item.position[2] > 0;

  return (
    <group ref={groupRef} position={item.position} rotation={item.rotation} scale={item.scale}>
      {/* 1. VISITOR NAME: Directly ABOVE Word in clean, restrained typography */}
      <Text
        font="/fonts/Outfit-SemiBold.woff"
        fontSize={0.20}
        color={isForeground ? '#F7F4EE' : '#A3A3A3'}
        anchorX="center"
        anchorY="bottom"
        position={[0, 0.54, 0.08]}
        letterSpacing={0.12}
        maxWidth={4.8}
      >
        {item.contribution.visitor_name.toUpperCase()}
      </Text>

      {/* 2. SELECTED WORD: True 3D Extruded Typographic Geometry */}
      {/* Front lacquer face uses materials[0], deep beveled sides use materials[1] */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={materials}
        castShadow
        receiveShadow
      />

      {/* 3. Sculptural Accent Light-Blade directly beneath the 3D word */}
      <mesh position={[0, -0.48, -0.04]}>
        <planeGeometry args={[Math.max(1.8, wordLength * 0.32), 0.024]} />
        <meshBasicMaterial
          color={item.color}
          transparent
          opacity={isForeground ? 0.85 : 0.35}
        />
      </mesh>
    </group>
  );
};
