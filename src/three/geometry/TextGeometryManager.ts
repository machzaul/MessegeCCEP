import * as THREE from 'three';
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

let cachedFont: Font | null = null;
let fontLoadingPromise: Promise<Font> | null = null;

// Geometry cache indexed by normalized word text
const geometryCache = new Map<string, THREE.BufferGeometry>();

// Material cache indexed by hex color string
const materialCache = new Map<string, [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial]>();

/**
 * Loads the locally bundled Typeface JSON font asynchronously.
 * Fully offline - loads from public/fonts/helvetiker_bold.typeface.json.
 */
export async function loadWordFont(): Promise<Font> {
  if (cachedFont) {
    return cachedFont;
  }

  if (!fontLoadingPromise) {
    fontLoadingPromise = fetch('/fonts/helvetiker_bold.typeface.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load 3D typeface: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then((json) => {
        const loader = new FontLoader();
        cachedFont = loader.parse(json);
        return cachedFont;
      })
      .catch((err) => {
        console.error('[3D Typography] Font loading error:', err);
        fontLoadingPromise = null;
        throw err;
      });
  }

  return fontLoadingPromise;
}

/**
 * Synchronously returns the cached font if already loaded.
 */
export function getLoadedFont(): Font | null {
  return cachedFont;
}

/**
 * Generates or retrieves a cached, centered 3D TextGeometry with extrusion and bevels.
 * Each word is centered around (0, 0, 0) so positions and bounding boxes are predictable.
 */
export function getOrCreateWordGeometry(wordText: string, font: Font): THREE.BufferGeometry {
  const normalized = wordText.trim().toUpperCase();

  if (geometryCache.has(normalized)) {
    return geometryCache.get(normalized)!;
  }

  // Adjust font size and extrusion depth based on word length for visual balance
  const len = normalized.length;
  const size = len > 9 ? 0.52 : len > 6 ? 0.58 : 0.64;
  const height = 0.22; // Physical extrusion depth
  const bevelThickness = 0.035; // How deep into text the bevel extends
  const bevelSize = 0.022; // How far outward from outline the bevel extends

  const geometry = new TextGeometry(normalized, {
    font,
    size,
    height,
    curveSegments: 5,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelOffset: 0,
    bevelSegments: 3,
  });

  // Calculate bounds and center geometry at origin (0, 0, 0)
  geometry.computeBoundingBox();
  geometry.center();
  geometry.computeVertexNormals();

  geometryCache.set(normalized, geometry);
  return geometry;
}

/**
 * Generates or retrieves a cached pair of [FrontMaterial, SideMaterial].
 * Three.js TextGeometry uses Material Index 0 for front/back faces
 * and Material Index 1 for extruded sides and bevels.
 */
export function getOrCreateWordMaterials(
  colorHex: string
): [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial] {
  const key = colorHex.toLowerCase();

  if (materialCache.has(key)) {
    return materialCache.get(key)!;
  }

  const frontColor = new THREE.Color(colorHex);
  // Darken side color to create deep physical contrast and shadow on the extrusion sides
  const sideColor = frontColor.clone().multiplyScalar(0.36);

  // 1. FRONT FACE MATERIAL:
  // Rich lacquer finish with controlled specular highlight and subtle metallic sheen
  const frontMat = new THREE.MeshStandardMaterial({
    color: frontColor,
    roughness: 0.22,
    metalness: 0.16,
    name: `front-${key}`,
  });

  // 2. SIDE & BEVEL MATERIAL:
  // Darker tone with higher roughness to emphasize depth separation
  const sideMat = new THREE.MeshStandardMaterial({
    color: sideColor,
    roughness: 0.46,
    metalness: 0.30,
    name: `side-${key}`,
  });

  const pair: [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial] = [frontMat, sideMat];
  materialCache.set(key, pair);
  return pair;
}

/**
 * Dispose cached geometries and materials if scene needs full reset
 */
export function clearGeometryCache(): void {
  geometryCache.forEach((geom) => geom.dispose());
  geometryCache.clear();

  materialCache.forEach(([frontMat, sideMat]) => {
    frontMat.dispose();
    sideMat.dispose();
  });
  materialCache.clear();
}
