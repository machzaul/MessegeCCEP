import { Contribution, SpatialWordItem } from '../../types';

// Curated Category Palette aligned with Coca-Cola brand and exhibition typography
const CATEGORY_COLORS: Record<string, string> = {
  // New 5 Bilingual Themes
  'Courage & Action': '#F40009', // Official Coca-Cola Red
  'Growth & Momentum': '#F59E0B', // Radiant Gold-Amber
  'Unity & Synergy': '#F7F4EE', // Warm White / Platinum
  'Innovation & Vision': '#38BDF8', // Electric Cerulean
  'Excellence & Victory': '#34D399', // Mineral Jade

  // Legacy categories fallback
  'Semangat & Aksi': '#F40009',
  'Persatuan & Harmoni': '#F7F4EE',
  'Harapan & Masa Depan': '#F59E0B',
  'Kebaikan & Karakter': '#34D399',
  'Kreativitas & Cipta': '#38BDF8',
};

interface BoundingBox2D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export class SpatialLayoutManager {
  /**
   * Deterministically calculates 3D spatial layout for all contributions
   * ensures name-above-word placement and collision avoidance across stratified depth layers.
   */
  static calculateLayout(contributions: Contribution[], maxDensity = 150): SpatialWordItem[] {
    const items: SpatialWordItem[] = [];
    const total = contributions.length;

    // We process from newest to oldest for visual prominence
    // Recent items get foreground slots; older items settle into depth layers
    const reversed = [...contributions].reverse();

    // Track occupied bounding boxes per depth layer to avoid overlapping
    const layerBoxes: Map<number, BoundingBox2D[]> = new Map();

    reversed.forEach((contribution, index) => {
      // Determine depth layer (0 = Hero Foreground, 1 = Midground, 2 = Deep Background)
      let layer = 0;
      let layerZ = 0;
      let scale = 1.0;

      if (index < 25) {
        layer = 0;
        layerZ = 1.5 - (index * 0.05);
        scale = 1.0;
      } else if (index < 75) {
        layer = 1;
        layerZ = -2.5 - ((index - 25) * 0.06);
        scale = 0.78;
      } else {
        layer = 2;
        layerZ = -7.0 - ((index - 75) * 0.05);
        scale = 0.58;
      }

      if (!layerBoxes.has(layer)) {
        layerBoxes.set(layer, []);
      }
      const boxes = layerBoxes.get(layer)!;

      // Approximate dimensions of the 3D extruded word + visitor name combo
      const wordLen = contribution.word_text.length;
      const width = Math.max(2.4, wordLen * 0.42) * scale;
      const height = 1.18 * scale;

      // Deterministic positioning using cylindrical / sunflower spiral pattern
      const goldenAngle = 2.39996323; // ~137.5 degrees
      let x = 0;
      let y = 0;
      let foundSlot = false;

      // Try deterministic candidate angles and radii
      const maxAttempts = 60;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const step = index + attempt * 2;
        const angle = step * goldenAngle;
        
        // Elliptical distribution matching widescreen displays (16:9)
        const radiusBase = Math.sqrt(step + 1) * (layer === 0 ? 1.45 : layer === 1 ? 2.1 : 2.7);
        const candX = Math.cos(angle) * radiusBase * 1.6;
        const candY = Math.sin(angle) * radiusBase * 0.92;

        // Keep within safe camera frustum bounds
        const safeX = layer === 0 ? 11 : layer === 1 ? 16 : 22;
        const safeY = layer === 0 ? 6.5 : layer === 1 ? 9.5 : 13;

        if (Math.abs(candX) > safeX || Math.abs(candY) > safeY) {
          continue;
        }

        const candidateBox: BoundingBox2D = {
          minX: candX - width / 2,
          maxX: candX + width / 2,
          minY: candY - height / 2,
          maxY: candY + height / 2,
        };

        // Check collision with existing boxes in this depth layer
        const hasCollision = boxes.some((box) => {
          return !(
            candidateBox.maxX < box.minX ||
            candidateBox.minX > box.maxX ||
            candidateBox.maxY < box.minY ||
            candidateBox.minY > box.maxY
          );
        });

        if (!hasCollision) {
          x = candX;
          y = candY;
          boxes.push(candidateBox);
          foundSlot = true;
          break;
        }
      }

      // Fallback grid placement if spiral was dense
      if (!foundSlot) {
        const cols = layer === 0 ? 6 : 9;
        const col = index % cols;
        const row = Math.floor(index / cols);
        x = (col - cols / 2 + 0.5) * 3.4;
        y = (row % 6 - 2.5) * 1.9;
      }

      // Category color
      const color = CATEGORY_COLORS[contribution.word_category] || '#F40009';

      // Spherical amphitheater curvature + deliberate subtle isometric tilt to reveal extrusion depth
      const rotY = -x * 0.024;
      const rotX = y * 0.022 + 0.035;

      items.push({
        id: contribution.id,
        contribution,
        position: [x, y, layerZ],
        rotation: [rotX, rotY, 0],
        scale,
        color,
        isNew: index === 0, // Most recent
      });
    });

    // Return in natural order
    return items.reverse();
  }
}
