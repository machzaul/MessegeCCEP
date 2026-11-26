import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import gsap from 'gsap';
import { loadWordFont } from '../../three/geometry/TextGeometryManager';

export type TrophyViewMode = 'auto' | 'front' | 'flip';

interface InteractiveWordStage3DProps {
  wordText: string;
  visitorName: string;
  viewMode?: TrophyViewMode;
  isLaunching: boolean;
  onExitComplete: () => void;
  onBeamFlash?: () => void;
  onUserInteract?: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createGlowTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(128, 128, (ctx, w) => {
    const grad = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,120,80,0.6)');
    grad.addColorStop(1, 'rgba(255,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, w);
  });
}

function createBeamTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(4, 128, (ctx) => {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0.5)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 128);
  });
}

// 1024x1024 procedural bottle-cap face texture matching words-of-a-century-v4-preview.html
function createCapFaceTexture(visitorName: string): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 1024, (ctx, _, size) => {
    const W = size / 2;

    // Outer deep maroon-to-red radial gradient (outside the white ring)
    const outerGrad = ctx.createRadialGradient(W * 0.8, W * 0.7, 0, W, W, W);
    outerGrad.addColorStop(0, '#ff2a20');
    outerGrad.addColorStop(0.55, '#c4000c');
    outerGrad.addColorStop(1, '#5a0004');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(W, W, W, 0, Math.PI * 2);
    ctx.fill();

    // Crisp white circle stroke
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.arc(W, W, W * 0.86, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright red radial gradient
    const innerGrad = ctx.createRadialGradient(W * 0.85, W * 0.7, 0, W, W, W * 0.83);
    innerGrad.addColorStop(0, '#ff1a1f');
    innerGrad.addColorStop(0.7, '#e4000f');
    innerGrad.addColorStop(1, '#b0000a');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.arc(W, W, W * 0.83, 0, Math.PI * 2);
    ctx.fill();

    // Clipped white dynamic Coca-Cola ribbon
    ctx.save();
    ctx.beginPath();
    ctx.arc(W, W, W * 0.83, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(W * 0.25, W * 0.5);
    ctx.quadraticCurveTo(W * 1, W * 0.78, W * 1.85, W * 0.5);
    ctx.lineTo(W * 1.85, W * 0.62);
    ctx.quadraticCurveTo(W * 1, W * 0.96, W * 0.2, W * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // WORDS OF A CENTURY header
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 44px "Barlow Condensed", "Outfit", sans-serif';
    ctx.fillText('W O R D S  O F  A  C E N T U R Y', W, W * 0.36);

    // #TERUSMELESAT skewed white pill
    ctx.save();
    ctx.translate(W, W * 1.66);
    ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.fillStyle = '#ffffff';
    const pw = W * 0.86;
    const ph = W * 0.15;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 12);
    } else {
      ctx.rect(-pw / 2, -ph / 2, pw, ph);
    }
    ctx.fill();
    ctx.fillStyle = '#e4000f';
    ctx.font = '700 56px "Lilita One", "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('#TERUSMELESAT', 0, 4);
    ctx.restore();

    // Skewed red name plaque
    const name = visitorName.toUpperCase();
    const s = 74;
    ctx.save();
    ctx.font = `700 ${s}px "Barlow Condensed", "Outfit", sans-serif`;
    const r = ctx.measureText(name).width;
    const o = s * 0.6;
    const a = s * 0.55;
    const lw = r + o * 2 + a * 4;
    const ch = s * 1.25;
    ctx.translate(W - lw / 2 + 20, W * 1.32);
    ctx.transform(1, 0, -0.3, 1, 0, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(s * 0.2, s * 0.25, lw, ch);
    const ng = ctx.createLinearGradient(0, 0, lw, 0);
    ng.addColorStop(0, '#bf000a');
    ng.addColorStop(1, '#f5170f');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, lw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(a, ch / 2 - s * 0.05, o, s * 0.1);
    ctx.fillRect(lw - a - o, ch / 2 - s * 0.05, o, s * 0.1);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(name, lw / 2, ch / 2 + s * 0.36);
    ctx.restore();
  });
}

function createCapShape(radius = 1.55, lobes = 21): THREE.Shape {
  const shape = new THREE.Shape();
  const segments = lobes * 12;
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const r = radius * (0.955 + 0.045 * Math.cos(angle * lobes));
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return shape;
}

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const StageContent: React.FC<{
  font: Font;
  wordText: string;
  visitorName: string;
  viewMode: TrophyViewMode;
  isLaunching: boolean;
  onExitComplete: () => void;
  onBeamFlash?: () => void;
  onUserInteract?: () => void;
}> = ({
  font,
  wordText,
  visitorName,
  viewMode,
  isLaunching,
  onExitComplete,
  onBeamFlash,
  onUserInteract,
}) => {
  const { gl, scene, camera, size } = useThree();
  const controlsRef = useRef<any>(null);
  const podiumGroupRef = useRef<THREE.Group>(null);
  const trophyRef = useRef<THREE.Group>(null);
  const ledRefs = useRef<THREE.Mesh[]>([]);
  const lasersRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);
  const auraRef = useRef<THREE.Sprite>(null);
  const launchBeamRef = useRef<THREE.Mesh>(null);
  const warpRef = useRef<THREE.LineSegments>(null);
  const bloomPassRef = useRef<UnrealBloomPass | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);

  const entranceProgressRef = useRef(0);
  const launchStateRef = useRef<{
    t0: number;
    ang: number;
    rot: number;
    spin: number;
    P: number;
    beamFired: boolean;
    done: boolean;
  } | null>(null);
  const camLayoutRef = useRef({ W: size.width, H: size.height, P: 0, dist: 11.2 });

  const capRadius = 1.55;
  const trophyY = 0.75;
  const podiumTopY = -1.5; // -2.4 + 0.34 + 0.3 + 0.26

  // Setup RoomEnvironment & ACESFilmicToneMapping + EffectComposer (UnrealBloomPass) matching v4 preview
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.82;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    scene.background = new THREE.Color(0x070102);
    scene.fog = new THREE.Fog(0x070102, 14, 30);

    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment(gl);
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;

    const composer = new EffectComposer(gl);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, size.width), Math.max(1, size.height)),
      0.4,
      0.35,
      1.05
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    bloomPassRef.current = bloomPass;
    composerRef.current = composer;

    return () => {
      composer.dispose();
      bloomPass.dispose();
      bloomPassRef.current = null;
      composerRef.current = null;
      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, camera]);

  // Keep EffectComposer & Camera setViewOffset sized to viewport (matching ne() & k() in v4 preview)
  useEffect(() => {
    const W = Math.max(1, size.width);
    const H = Math.max(1, size.height);
    const P = W >= 820 && W > H ? Math.round(Math.min(W * 0.4, 540)) : 0;
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 30);
    const tanHalf = 2 * Math.tan(fovRad / 2);
    const fit = trophyY + capRadius - -2.4; // 4.7
    const effAspect = Math.max(0.4, (W - P) / H);
    const dist = THREE.MathUtils.clamp(
      Math.max((fit + 4) / tanHalf, 7.4 / (tanHalf * effAspect)),
      8,
      26
    );
    camLayoutRef.current = { W, H, P, dist };

    if (!isLaunching) {
      persp.aspect = (W + P) / H;
      if (P > 0) {
        persp.setViewOffset(W + P, H, 0, 0, W, H);
      } else {
        persp.clearViewOffset();
      }
      persp.updateProjectionMatrix();
      const targetY = controlsRef.current?.target?.y ?? -0.1;
      const curAng = controlsRef.current
        ? Math.atan2(
            camera.position.x - controlsRef.current.target.x,
            camera.position.z - controlsRef.current.target.z
          )
        : 0;
      camera.position.set(Math.sin(curAng) * dist, targetY + 1.2, Math.cos(curAng) * dist);
      controlsRef.current?.update();
    }

    if (composerRef.current) {
      composerRef.current.setSize(W, H);
    }
    if (bloomPassRef.current) {
      bloomPassRef.current.setSize(W, H);
    }
  }, [size.width, size.height, camera, isLaunching]);

  // View mode transitions (AUTO / FRONT / FLIP)
  useEffect(() => {
    if (!controlsRef.current) return;
    if (viewMode === 'auto') {
      controlsRef.current.autoRotate = true;
    } else {
      controlsRef.current.autoRotate = false;
      const targetAngle = viewMode === 'front' ? 0 : Math.PI;
      const dist = camera.position.distanceTo(controlsRef.current.target);
      const startAngle = Math.atan2(
        camera.position.x - controlsRef.current.target.x,
        camera.position.z - controlsRef.current.target.z
      );
      const delta = ((targetAngle - startAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const state = { t: 0 };
      gsap.to(state, {
        t: 1,
        duration: 0.7,
        ease: 'power2.inOut',
        onUpdate: () => {
          const ang = startAngle + delta * state.t;
          camera.position.x = Math.sin(ang) * dist;
          camera.position.z = Math.cos(ang) * dist;
          camera.lookAt(controlsRef.current.target);
        },
      });
    }
  }, [viewMode, camera]);

  // Textures
  const glowTex = useMemo(() => createGlowTexture(), []);
  const beamTex = useMemo(() => createBeamTexture(), []);
  const capFaceTex = useMemo(() => createCapFaceTexture(visitorName), [visitorName]);

  useEffect(() => {
    return () => {
      glowTex.dispose();
      beamTex.dispose();
      capFaceTex.dispose();
    };
  }, [glowTex, beamTex, capFaceTex]);

  // Geometries
  const capGeometry = useMemo(() => {
    const geom = new THREE.ExtrudeGeometry(createCapShape(capRadius, 21), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 4,
      curveSegments: 1,
    });
    geom.translate(0, 0, -0.11);
    return geom;
  }, []);

  const { wordGeometry, wordScale } = useMemo(() => {
    const normalized = wordText.trim().toUpperCase();
    const geom = new TextGeometry(normalized, {
      font,
      size: 1,
      height: 0.3,
      curveSegments: 6,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    const italic = new THREE.Matrix4().set(
      1, 0.12, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    );
    geom.applyMatrix4(italic);
    geom.computeBoundingBox();
    geom.center();
    const box = geom.boundingBox!;
    const scale = Math.min(3.4 / (box.max.x - box.min.x), 1.05 / (box.max.y - box.min.y));
    return { wordGeometry: geom, wordScale: scale };
  }, [font, wordText]);

  useEffect(() => {
    return () => {
      capGeometry.dispose();
      wordGeometry.dispose();
    };
  }, [capGeometry, wordGeometry]);

  // Materials matching v4 preview
  const materials = useMemo(() => {
    return {
      chrome: new THREE.MeshStandardMaterial({
        color: 0xcfcfd4,
        metalness: 1,
        roughness: 0.22,
        envMapIntensity: 0.55,
      }),
      capRed: new THREE.MeshStandardMaterial({
        color: 0xd4000d,
        metalness: 0.25,
        roughness: 0.3,
        envMapIntensity: 0.6,
      }),
      white: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.1,
        roughness: 0.35,
        envMapIntensity: 0.4,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: 0x1b1b1e,
        metalness: 0.9,
        roughness: 0.28,
        envMapIntensity: 0.9,
      }),
      gloss: new THREE.MeshStandardMaterial({
        color: 0x08080a,
        metalness: 0.6,
        roughness: 0.12,
        envMapIntensity: 0.8,
      }),
      wordFront: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x262222,
        metalness: 0,
        roughness: 0.45,
        envMapIntensity: 0.3,
      }),
      wordSide: new THREE.MeshStandardMaterial({
        color: 0x7a0808,
        emissive: 0x1a0000,
        metalness: 0.2,
        roughness: 0.45,
        envMapIntensity: 0.4,
      }),
      wordGlow: new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.95, 0.02, 0.05),
        toneMapped: false,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Rising dust particles
  const { dustPositions, dustSpeeds } = useMemo(() => {
    const count = 220;
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1 + Math.random() * 4.5;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = -2.3 + Math.random() * 7;
      pos[i * 3 + 2] = Math.sin(ang) * rad;
      spd[i] = 0.2 + Math.random() * 0.6;
    }
    return { dustPositions: pos, dustSpeeds: spd };
  }, []);

  // Background 40 diagonal laser beams
  const bgLasers = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => {
      const ang = (i / 40) * Math.PI * 2;
      const dist = 30 + Math.random() * 8;
      return {
        pos: [Math.cos(ang) * dist, 1 + Math.random() * 8, Math.sin(ang) * dist] as [
          number,
          number,
          number,
        ],
        rotZ: (Math.random() - 0.5) * 1.3,
        len: 10 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
      };
    });
  }, []);

  // 3D Launch Beam Texture & 170 3D Warp Speed Lines (matching g & _ in v4 preview)
  const launchBeamTex = useMemo(() => {
    return makeCanvasTexture(64, 256, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.2, 'rgba(255,140,100,0.8)');
      grad.addColorStop(1, 'rgba(255,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(56, 0);
      ctx.lineTo(34, 256);
      ctx.lineTo(30, 256);
      ctx.closePath();
      ctx.fill();
    });
  }, []);

  useEffect(() => {
    return () => {
      launchBeamTex.dispose();
    };
  }, [launchBeamTex]);

  const { warpPositions, warpData } = useMemo(() => {
    const count = 170;
    const pos = new Float32Array(count * 6);
    const data = Array.from({ length: count }, () => {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.2 + Math.random() * 7;
      return {
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad - 1,
        y: -6 + Math.random() * 30,
        l: 0.6 + Math.random() * 2,
      };
    });
    return { warpPositions: pos, warpData: data };
  }, []);

  // Initialize Upward Launch Sequence (matching si.launch() in v4 preview)
  useEffect(() => {
    if (!isLaunching) {
      launchStateRef.current = null;
      return;
    }
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, -0.1, 0);
    const ang = Math.atan2(camera.position.x - target.x, camera.position.z - target.z);
    const curRot = trophyRef.current?.rotation.y ?? 0;
    const rot = ((curRot % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    launchStateRef.current = {
      t0: performance.now(),
      ang,
      rot,
      spin: 0,
      P: camLayoutRef.current.P,
      beamFired: false,
      done: false,
    };
  }, [isLaunching, camera]);

  // Animation & Composer Render Loop (priority 1 replaces default R3F render)
  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const now = performance.now();
    const t = clock.getElapsedTime();
    const persp = camera as THREE.PerspectiveCamera;
    const ls = launchStateRef.current;

    if (ls && podiumGroupRef.current && trophyRef.current) {
      // Exact Se(Y, B) launch sequence from v4 preview
      const W = (now - ls.t0) / 1000;
      const { W: vw, H: vh, dist } = camLayoutRef.current;
      const targetY = controlsRef.current?.target?.y ?? -0.1;

      const pe = easeInOutCubic(clamp01(W / 0.55));
      const ge = ls.ang * (1 - pe);
      persp.position.set(Math.sin(ge) * dist, targetY + 1.2 - 0.4 * pe, Math.cos(ge) * dist);

      const curP = ls.P * (1 - pe);
      persp.aspect = (vw + curP) / vh;
      if (curP > 0.5) {
        persp.setViewOffset(vw + curP, vh, 0, 0, vw, vh);
      } else {
        persp.clearViewOffset();
      }

      const A = clamp01((W - 0.55) / 0.6);
      if (bloomPassRef.current) {
        bloomPassRef.current.strength = 0.4 + 0.7 * A;
      }

      const re = clamp01((W - 1.15) / 1.15);
      const X = 0.6 * easeInOutCubic(A) + 22 * Math.pow(re, 2.2);
      podiumGroupRef.current.position.y = X;

      ls.spin += dt * (6 * A + 18 * re);
      trophyRef.current.rotation.y = ls.rot * (1 - pe) + ls.spin;
      trophyRef.current.scale.setScalar(1 - 0.35 * re);

      const oe = targetY + 0.2 + Math.min(X, 4.5) * 0.55;
      persp.lookAt(0, oe, 0);
      persp.fov = 30 + 10 * easeInOutCubic(re);
      persp.updateProjectionMatrix();

      if (launchBeamRef.current) {
        launchBeamRef.current.visible = A > 0;
        const Z = 0.5 + 9 * re;
        launchBeamRef.current.scale.set(1.6 * (1 - 0.4 * re), Z, 1);
        launchBeamRef.current.position.set(0, trophyY + X - Z / 2 - capRadius * 0.4, 0.3);
        const mat = launchBeamRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = A * 0.9;
      }

      if (warpRef.current) {
        warpRef.current.visible = A > 0;
        const speed = 4 + 70 * re * re;
        const lenScale = 1 + speed / 10;
        const attr = warpRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < warpData.length; i++) {
          const item = warpData[i];
          item.y -= speed * dt;
          if (item.y < -6) item.y += 30;
          arr[i * 6] = item.x;
          arr[i * 6 + 1] = item.y + oe;
          arr[i * 6 + 2] = item.z;
          arr[i * 6 + 3] = item.x;
          arr[i * 6 + 4] = item.y + oe + item.l * lenScale;
          arr[i * 6 + 5] = item.z;
        }
        attr.needsUpdate = true;
        const wMat = warpRef.current.material as THREE.LineBasicMaterial;
        wMat.opacity = A * (0.2 + 0.45 * re);
      }

      if (W > 1.95 && !ls.beamFired) {
        ls.beamFired = true;
        onBeamFlash?.();
      }
      if (W > 2.35 && !ls.done) {
        ls.done = true;
        onExitComplete();
      }
    } else {
      // Entrance animation (1.6s) then gentle idle float
      if (entranceProgressRef.current < 1 && podiumGroupRef.current && trophyRef.current) {
        entranceProgressRef.current = Math.min(1, entranceProgressRef.current + dt / 1.6);
        const ge = 1 - Math.pow(1 - entranceProgressRef.current, 3);
        trophyRef.current.rotation.y = (1 - ge) * Math.PI * 2;
        trophyRef.current.scale.setScalar(0.6 + 0.4 * ge);
        podiumGroupRef.current.position.y = (1 - ge) * -1;
      } else if (podiumGroupRef.current) {
        podiumGroupRef.current.position.y = Math.sin(t * 1.2) * 0.06;
      }
      if (launchBeamRef.current) launchBeamRef.current.visible = false;
      if (warpRef.current) warpRef.current.visible = false;
      if (bloomPassRef.current) bloomPassRef.current.strength = 0.4;
      controlsRef.current?.update();
    }

    // Rising dust (accelerates during launch)
    if (dustRef.current) {
      const dustMult = ls ? 1 + Math.min(10, (now - ls.t0) / 100) : 1;
      const attr = dustRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < dustSpeeds.length; i++) {
        arr[i * 3 + 1] += dustSpeeds[i] * dt * dustMult;
        if (arr[i * 3 + 1] > 5) arr[i * 3 + 1] = -2.3;
      }
      attr.needsUpdate = true;
    }

    // Pulsing LED rings (+2 boost during launch)
    ledRefs.current.forEach((mesh, idx) => {
      if (mesh && mesh.material instanceof THREE.MeshBasicMaterial) {
        mesh.material.color.setRGB(
          2.4 + 0.8 * Math.sin(t * 3 + idx * 1.3) + (ls ? 2 : 0),
          0.2,
          0.08
        );
      }
    });

    // Aura breathing
    if (auraRef.current) {
      auraRef.current.material.opacity = 0.32 + 0.1 * Math.sin(t * 2.2);
    }

    // Background laser shimmer
    if (lasersRef.current) {
      lasersRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material instanceof THREE.MeshBasicMaterial) {
          mesh.material.opacity = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + bgLasers[idx].phase));
        }
      });
    }

    // Render via EffectComposer (UnrealBloomPass + OutputPass)
    if (composerRef.current) {
      composerRef.current.render();
    } else {
      gl.render(scene, camera);
    }
  }, 1);

  // Podium tiers
  const podiumTiers = useMemo(() => {
    let curY = -2.4;
    return [
      [2.35, 0.34],
      [1.9, 0.3],
      [1.45, 0.26],
    ].map(([radius, height]) => {
      const y = curY;
      curY += height;
      return { radius, height, y };
    });
  }, []);

  const stemHeight = -capRadius * 0.9 - (podiumTopY - trophyY);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        target={[0, -0.1, 0]}
        enabled={!isLaunching}
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.52}
        autoRotate={viewMode === 'auto' && !isLaunching}
        autoRotateSpeed={2}
        onStart={onUserInteract}
      />

      {/* 3D Vertical Launch Beam & 170 Warp Speed Lines */}
      <mesh ref={launchBeamRef} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={launchBeamTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          opacity={0}
        />
      </mesh>
      <lineSegments ref={warpRef} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={warpPositions.length / 3}
            array={warpPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={new THREE.Color(2.4, 1.2, 1)}
          toneMapped={false}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </lineSegments>

      {/* Exact v4 Lights */}
      <ambientLight intensity={0.15} color={0xffffff} />
      <directionalLight position={[3, 6, 8]} intensity={0.9} color={0xffffff} />
      <pointLight position={[-5, 1, 3]} intensity={35} distance={20} decay={1.6} color={0xff1e10} />
      <pointLight position={[5, 0, -3]} intensity={35} distance={20} decay={1.6} color={0xff1e10} />
      <spotLight
        position={[0, 7, 2]}
        intensity={18}
        distance={20}
        angle={0.45}
        penumbra={0.7}
        decay={1.4}
        color={0xfff0ea}
      />

      {/* Top 7 Ceiling Spotlight Bulbs + 3 Volumetric Cones */}
      {Array.from({ length: 7 }, (_, idx) => {
        const x = -4.2 + idx * 1.4;
        return (
          <group key={idx}>
            <sprite position={[x, 4.6, -3]} scale={[0.32, 0.32, 0.32]}>
              <spriteMaterial
                map={glowTex}
                color={new THREE.Color(2, 1.2, 1)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </sprite>
            {idx % 2 === 1 && (
              <mesh position={[x * 0.8, 1.1, -2.4]} rotation={[0, 0, -x * 0.05]}>
                <cylinderGeometry args={[0.08, 1.1, 7, 32, 1, true]} />
                <meshBasicMaterial
                  map={beamTex}
                  color={0xffdcd0}
                  transparent
                  opacity={0.12}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 40 Background Diagonal Laser Beams */}
      <group ref={lasersRef}>
        {bgLasers.map((b, idx) => (
          <mesh
            key={idx}
            position={b.pos}
            rotation={[0, Math.atan2(-b.pos[0], -b.pos[2]), b.rotZ]}
          >
            <planeGeometry args={[0.1, b.len]} />
            <meshBasicMaterial
              color={new THREE.Color(1.6, 0.12, 0.05)}
              toneMapped={false}
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        ))}
      </group>

      {/* Rising Dust Particles */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={dustPositions.length / 3}
            array={dustPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.09}
          map={glowTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          color={new THREE.Color(2, 1, 0.8)}
          toneMapped={false}
        />
      </points>

      {/* Dark Metallic Stage Floor + 3 HDR Concentric Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.4, 0]}>
        <circleGeometry args={[9, 96]} />
        <meshStandardMaterial color={0x120304} metalness={0.85} roughness={0.25} envMapIntensity={0.5} />
      </mesh>
      {[
        [3.4, 0.025, 1],
        [4.4, 0.018, 0.7],
        [5.6, 0.012, 0.45],
      ].map(([r, w, op], idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.39, 0]}>
          <ringGeometry args={[r, r + w, 128]} />
          <meshBasicMaterial
            color={new THREE.Color(1.8, 0.14, 0.06)}
            toneMapped={false}
            transparent
            opacity={op}
          />
        </mesh>
      ))}

      {/* 3-Tiered Dark Metal + Gloss + Chrome + LED Podium */}
      {podiumTiers.map((tier, idx) => (
        <group key={idx}>
          <mesh position={[0, tier.y + tier.height / 2, 0]} material={materials.darkMetal}>
            <cylinderGeometry args={[tier.radius, tier.radius, tier.height, 128]} />
          </mesh>
          <mesh
            position={[0, tier.y + tier.height + 0.001, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={materials.gloss}
          >
            <circleGeometry args={[tier.radius - 0.02, 128]} />
          </mesh>
          <mesh
            position={[0, tier.y + tier.height, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.chrome}
          >
            <torusGeometry args={[tier.radius, 0.022, 10, 160]} />
          </mesh>
          <mesh
            ref={(el) => {
              if (el) ledRefs.current[idx] = el;
            }}
            position={[0, tier.y + tier.height * 0.28, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[tier.radius + 0.006, 0.016, 8, 160]} />
            <meshBasicMaterial color={new THREE.Color(3, 0.25, 0.1)} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Floating Trophy Group */}
      <group ref={podiumGroupRef}>
        <group ref={trophyRef} position={[0, trophyY, 0]}>
          {/* Bottle Cap Crown Body */}
          <mesh geometry={capGeometry} material={materials.capRed} />

          {/* Front & Back 1024x1024 Texture Discs + White 3D Torus Rings */}
          {[1, -1].map((side) => (
            <group key={side}>
              <mesh
                position={[0, 0, side * 0.172]}
                rotation={[0, side < 0 ? Math.PI : 0, 0]}
              >
                <circleGeometry args={[capRadius * 0.9, 96]} />
                <meshStandardMaterial
                  map={capFaceTex}
                  metalness={0.2}
                  roughness={0.45}
                  envMapIntensity={0.35}
                />
              </mesh>
              <mesh position={[0, 0, side * 0.18]} material={materials.white}>
                <torusGeometry args={[capRadius * 0.776, 0.04, 12, 128]} />
              </mesh>
            </group>
          ))}

          {/* Identical Front & Back 3D Extruded Word + Red Glow Backing */}
          {[1, -1].map((side) => (
            <group key={`word-${side}`}>
              <mesh
                geometry={wordGeometry}
                material={[materials.wordFront, materials.wordSide]}
                scale={wordScale}
                position={[0, 0.05, side * 0.42]}
                rotation={[0, side < 0 ? Math.PI : 0, 0]}
              />
              <mesh
                geometry={wordGeometry}
                material={materials.wordGlow}
                scale={[wordScale * 1.035, wordScale * 1.07, wordScale * 0.8]}
                position={[0, 0.05, side * 0.36]}
                rotation={[0, side < 0 ? Math.PI : 0, 0]}
              />
            </group>
          ))}

          {/* Chrome Stem & Collar */}
          <mesh
            position={[0, podiumTopY - trophyY + stemHeight / 2, 0]}
            material={materials.chrome}
          >
            <cylinderGeometry args={[0.15, 0.2, stemHeight, 32]} />
          </mesh>
          <mesh position={[0, podiumTopY - trophyY + 0.04, 0]} material={materials.chrome}>
            <cylinderGeometry args={[0.5, 0.56, 0.08, 48]} />
          </mesh>

          {/* Soft Red Radial Aura Behind Trophy */}
          <sprite ref={auraRef} position={[0, 0, -0.6]} scale={[capRadius * 4.2, capRadius * 4.2, 1]}>
            <spriteMaterial
              map={glowTex}
              color={new THREE.Color(0.9, 0.15, 0.06)}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
              transparent
              opacity={0.4}
            />
          </sprite>
        </group>
      </group>
    </>
  );
};

export const InteractiveWordStage3D: React.FC<InteractiveWordStage3DProps> = ({
  wordText,
  visitorName,
  viewMode = 'auto',
  isLaunching,
  onExitComplete,
  onBeamFlash,
  onUserInteract,
}) => {
  const [font, setFont] = useState<Font | null>(null);

  useEffect(() => {
    let active = true;
    loadWordFont()
      .then((loadedFont) => {
        if (active) setFont(loadedFont);
      })
      .catch((err) => {
        console.error('[InteractiveWordStage3D] Font loading error:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[360px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none overflow-hidden">
      <Canvas
        camera={{ position: [0, 1.1, 11.2], fov: 30, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        dpr={[1, 2]}
        className="w-full h-full"
      >
        {font && (
          <StageContent
            font={font}
            wordText={wordText}
            visitorName={visitorName}
            viewMode={viewMode}
            isLaunching={isLaunching}
            onExitComplete={onExitComplete}
            onBeamFlash={onBeamFlash}
            onUserInteract={onUserInteract}
          />
        )}
      </Canvas>
    </div>
  );
};
