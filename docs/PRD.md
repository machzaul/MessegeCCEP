# Product Requirements Document (PRD)
## Interactive Word Wall 3D — Offline Dual-Screen Installation

### 1. Executive Summary
The **Interactive Word Wall 3D** is an enterprise-grade, high-end interactive digital installation designed for physical brand activations, exhibitions, and corporate events. Running entirely offline on a single Windows Mini PC with two connected displays, the system enables event visitors to select inspiring words and immortalize their presence on a shared, real-time 3D spatial word tapestry.

### 2. Physical Setup & Hardware Architecture
- **Host Machine:** Windows Mini PC (Windows 10/11 64-bit, Intel Core i5/i7 or AMD Ryzen 5/7, 16GB RAM, SSD, integrated or dedicated GPU).
- **Display 1 (Input Station):** Landscape Touchscreen Kiosk (1080p or 4K resolution) placed at visitor standing height.
- **Display 2 (Word Wall 3D):** Large-format LED Video Wall or High-Luminance Projector (1080p or 4K resolution).
- **Network Environment:** Strictly offline, air-gapped physical installation. Zero external WAN dependency.

### 3. Key User Journeys
#### Screen 1: Visitor Touchscreen Experience
1. **Welcome Screen:** Displays animated ambient branding, headline "YOUR WORD. YOUR IMPACT.", and a prominent touch button "Mulai Sekarang".
2. **Name Entry:** Visitors enter their name (1–24 characters) using a custom on-screen virtual keyboard with tactile audio feedback and real-time validation.
3. **Word Selection:** Visitors browse exactly 100 categorized Indonesian words with local instant search, category filtering pills, and live selection preview. Visitors may choose exactly ONE word.
4. **Confirmation Screen:** Highlights the spatial hierarchy with the visitor's name directly above their chosen word before submission.
5. **Success Screen:** Plays celebratory particle confetti, displays the persisted contribution, and automatically resets after a 6-second countdown for the next visitor.

#### Screen 2: 3D Spatial Word Wall Experience
- **Immersive 3D Space:** Dark navy universe with subtle ambient lighting, floating stardust particles, and dynamic spatial typography.
- **Visual Hierarchy:** Every contribution displays the visitor's name in small typography directly ABOVE the bold, dominant word element.
- **Real-Time Entrance:** Incoming contributions glide into view through a smooth 3D bloom animation and settle into a deterministic, non-colliding spatial slot.
- **Depth Stratification:** Recent contributions occupy prominent foreground slots; older contributions gracefully recede into stratified depth planes.

#### Screen 3: Protected Operator Dashboard (`/operator`)
- PIN-secured control panel (default: `1234`).
- Real-time pause and resume controls.
- Safe visual composition reset (clears the 3D wall view for new sessions without deleting database records).
- One-click visitor moderation (hide/show contributions).
- Word vocabulary management (enable/disable individual words).
- SQLite backup creation and one-click database restoration.
- CSV export download for post-event analytics.
