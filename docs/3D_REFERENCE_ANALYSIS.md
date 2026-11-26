# 3D Reference Analysis & Implementation Audit

**Reference Source:** Figma `↳ Wall Message` → `Words of a Century v5 · Tablet 1180×820` → `Konfirmasi 3D` (`382:1255`) + close-up trophy reference (`media_1794470454053_8341a547.jpg`).

---

## Phase 1 — 3D Reference Analysis

### 1.1 Geometry
- **Bottle-Cap Medallion**:
  - 21-lobe scalloped crown cap (`baseRadius ~1.26`, `amplitude ~0.09`), beveled edge (`bevelSegments: 5`).
  - **3D White Inner Ring**: Rounded 3D tube (`TorusGeometry`) rather than flat 2D `RingGeometry`, giving tangible thickness and specular highlights.
  - **Dynamic White Ribbon**: Thick curved swoosh arc across the upper-middle inside the torus ring.
- **3D Extruded Word (`FEARLESS` / dynamic word)**:
  - Tall, condensed, slightly italic (`shear ~0.16`) display proportions.
  - Deep physical extrusion (`height ~0.24`) with crisp front bevel.
- **Plaque & Badges**:
  - `WORDS OF A CENTURY` curved/arc-aligned at top inside the torus ring.
  - `— {NAME} —` dark-red rectangular plaque slightly tilted, plus `#TERUSMELESAT` white pill badge below it.
- **3-Tiered Podium & Stem**:
  - Chrome cylindrical stem connecting the bottom of the cap to the top tier.
  - Three stepped dark metallic cylinders with thin glowing orange-red rim rings.

### 1.2 Material
- **Bottle Cap**: Glossy Coca-Cola Red (`#E4000F` / `#F40009`), `roughness ~0.20`, `metalness ~0.16` for crisp ridge highlights and deep crimson grooves.
- **3D Word Front Face**: Crisp warm white (`#FFFFFF`), high readability.
- **3D Word Extruded Sides**: Deep burgundy-crimson (`#5E0006`) so the white front face pops with strong 3D depth separation against the red bottle cap.
- **White Torus Ring**: Pure white (`#FFFFFF`) with subtle glossy shading.
- **Podium**: Dark gunmetal (`#18181B` → `#0D0D10`) with bright `#FF4E1E` emissive rim rings.

### 1.3 Lighting & Stage Atmosphere
- 6 glowing red ceiling spotlight bulbs at top (`y ~ 3.35`).
- 3 soft-edged volumetric spotlight cones shining downward.
- 4 diagonal glowing red laser lines + subtle red dust particles (`Points`).
- Soft radial red glow aura behind the medallion (no hard circular edge).
- Dark stage floor with 4 thin concentric glowing orange-red rings.

### 1.4 Camera & Composition
- Perspective camera (`fov: 42`, `position: [0, 0.25, 8.8]`) framed to the right of the `472px` left control panel.
- Horizontal-only (`Y`-axis) interactive 360° drag rotation (`X`-axis locked at `0.03`), plus `AUTO`, `FRONT`, and `FLIP` modes.

---

## Phase 2 — Existing 3D Implementation Audit

**Stack:** Three.js (`0.160.0`), `@react-three/fiber` (`8.15.16`), `@react-three/drei` (`9.96.1`), GSAP (`3.14.2`).

**Discrepancies identified in current [InteractiveWordStage3D.tsx](file:///c:/Users/USER/CODX/CocaCola_MasageWall/src/features/input/InteractiveWordStage3D.tsx):**
1. **Inner white ring** uses flat 2D `RingGeometry` instead of a 3D rounded `TorusGeometry`.
2. **3D word side extrusion** (`#E4000F`) blends into the red bottle cap; changing side extrusion to deep burgundy (`#5E0006`) creates the exact sculpted 3D contrast seen in the Figma close-up.
3. **3D word width/proportions**: Scaling `X` slightly condensed (`scale={[0.88, 1.08, 1]}`) with moderate italic shear (`0.15`) matches the tall, condensed Figma `FEARLESS` silhouette much more closely than raw `helvetiker_bold` proportions.
4. **Ribbon arc** is slightly too thin; thickening the curved white swoosh (`opacity: 0.92`) matches the close-up reference.
5. **Plaque & `#TERUSMELESAT` tilt**: Adding subtle `-0.035 rad` tilt on the plaque & pill matches the dynamic slant in the close-up.
6. **Memory / Performance**: Ensure `capGeometry`, `ribbonGeometry`, `wordGeometry`, textures, and materials are properly memoized and disposed on unmount/change.
