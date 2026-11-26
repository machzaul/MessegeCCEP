import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { SpatialWordItem } from '../../types';
import { SceneEnvironment } from './SceneEnvironment';
import { ParticleField } from './ParticleField';
import { WordObject } from './WordObject';
import { loadWordFont } from '../geometry/TextGeometryManager';

interface WallSceneProps {
  items: SpatialWordItem[];
  recentContributionId?: number | null;
  quality?: 'high' | 'performance';
}

export const WallScene: React.FC<WallSceneProps> = ({
  items,
  recentContributionId,
  quality = 'high',
}) => {
  const [font, setFont] = useState<Font | null>(null);

  useEffect(() => {
    let isMounted = true;
    loadWordFont()
      .then((loadedFont) => {
        if (isMounted) {
          setFont(loadedFont);
        }
      })
      .catch((err) => {
        console.error('Failed to load 3D typeface:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0.4, 15], fov: 46, near: 0.1, far: 80 }}
      dpr={quality === 'high' ? [1, 1.5] : [1, 1]}
      gl={{
        antialias: quality === 'high',
        powerPreference: 'high-performance',
        alpha: false,
      }}
      className="w-full h-full"
    >
      <color attach="background" args={['#090909']} />

      <SceneEnvironment />

      <ParticleField count={quality === 'high' ? 320 : 140} />

      <Suspense fallback={null}>
        <group>
          {font &&
            items.map((item) => (
              <WordObject
                key={item.id}
                item={item}
                font={font}
                isRecentlyAdded={item.id === recentContributionId}
              />
            ))}
        </group>
      </Suspense>
    </Canvas>
  );
};
