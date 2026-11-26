# Coca-Cola Interactive Word Wall
## Production-Ready, Fully Offline, Dual-Screen Installation

An interactive 3D spatial word installation designed for Coca-Cola brand activations on Windows Mini PCs with dual extended displays. Built with **React 18**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Node.js Express**, **Socket.IO**, and **SQLite**.

---

### 🌟 Key Features
- **100% Fully Offline:** Zero external CDN or Google Fonts dependencies at runtime. Local font files (`Outfit`, `SegoeUI`), local Lucide icons, vector Coca-Cola assets, and persistent SQLite database in WAL mode.
- **Brand Art Direction & Design System:**
  - Official Coca-Cola palette: Red (`#F40009`), Deep Obsidian (`#090909`), Charcoal (`#171717`), Warm White (`#F7F4EE`), and Neutral Slate (`#8C8C8C`).
  - Tactile 2.5D physical key-cap interface with specular bevels, recessed wells, and Web Audio feedback.
  - Centralized campaign copywriting configuration at [src/config/experienceCopy.ts](file:///c:/Users/USER/CODX/CocaCola_MasageWall/src/config/experienceCopy.ts).
- **Screen 1 — Input Kiosk (`/input`):**
  - High-impact Welcome screen with official Coca-Cola vector insignia and ambient red radial aura.
  - Tactile Name Entry with on-screen machined virtual keyboard (space, backspace, clear, caps) and physical keyboard support.
  - Exactly 100 categorized Indonesian words with real-time search, category ribbon, and tactile selection feedback.
  - Strict enforcement of exactly ONE word per submission.
  - Visual confirmation slab previewing the visitor's name directly above their word.
  - Celebratory success state with Coca-Cola red particulate celebration and automatic 4-second reset countdown.
- **Screen 2 — 3D Hero Word Wall (`/wall`):**
  - Atmospheric 3D spatial typography powered by Three.js & Troika SDF text geometry.
  - Deep black `#090909` gallery environment with dramatic Coca-Cola red rim lighting and warm white key lighting.
  - Visitor name strictly positioned directly ABOVE the dominant word.
  - Real-time entrance animation with glowing red light-blade sweep when a new contribution arrives via Socket.IO.
  - Deterministic `SpatialLayoutManager` preventing overlaps and depth-stratifying older contributions.
  - Stripped dashboard chrome for an uncluttered gallery experience (`Shift + D` toggles operator telemetry).
  - Resilient hardware-accelerated 2D canvas fallback (`WallFallback2D`) if WebGL is unavailable.
- **Operator Dashboard (`/operator`):**
  - Secured by Operator PIN (`1234`).
  - Pause / Resume 3D Wall.
  - "Clear Wall View" (resets visual composition for new sessions without deleting database records).
  - Instant visitor moderation (hide/show inappropriate names).
  - Vocabulary manager (toggle word availability).
  - CSV export and hot database backup / restoration.
- **Dual-Monitor Windows Automation:**
  - Automated PowerShell launcher (`scripts\launch-kiosk-displays.ps1`) detecting monitor geometries and launching independent browser kiosk profiles on Display 1 and Display 2.

---

### 🚀 Cara Menjalankan untuk Operator (1-Click Seamless)

Untuk kemudahan tim operasional di lokasi acara, seluruh sistem dapat dijalankan dengan **klik ganda (double-click)** berkas `.bat` di folder utama:

1. **`install.bat`**
   - Jalankan pertama kali setelah cloning dari GitHub.
   - Otomatis mengecek Node.js, mengunduh seluruh dependensi (`npm install`), dan membuat build produksi (`npm run build`).
2. **`start.bat`**
   - Menjalankan server lokal (backend & frontend) dan otomatis membuka browser ke layar **3D Word Wall** (`/wall`) dan **Kiosk Input** (`/input`).
3. **`start-dual-screen.bat`**
   - Mode Event: Otomatis mendeteksi 2 monitor yang terhubung ke PC Windows, membuka Kiosk Input di Monitor 1 (Touchscreen) dan 3D Word Wall di Monitor 2 (LED Wall) secara otomatis dalam mode fullscreen kiosk tanpa frame browser.
4. **`stop.bat`**
   - Menghentikan seluruh proses server dan membersihkan port dengan aman setelah acara selesai.

---

### 💻 Manual Command Line Guide (Developer)

#### 1. Development Mode (Hot Reload)
```cmd
npm run dev
```
Starts backend server on `http://localhost:3001` and Vite frontend on `http://localhost:5173`.

#### 2. Production Build
```cmd
npm run build
```
Compiles client assets into `dist/`. The Express backend automatically serves `dist/` on port 3001.

#### 3. Run Production Server
```cmd
npm start
```
Runs the standalone offline server on `http://localhost:3001`.

#### 4. Run Automated Tests
```cmd
npm test
```
Executes all 26 unit and integration test suites via Vitest.

---

### 📁 Documentation Index
- [PRD.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/PRD.md) — Product requirements and visitor journeys.
- [ARCHITECTURE.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/ARCHITECTURE.md) — System and component architecture.
- [DATABASE.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/DATABASE.md) — SQLite schema and indexing strategy.
- [EVENT_PROTOCOL.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/EVENT_PROTOCOL.md) — REST APIs and Socket.IO protocol.
- [OFFLINE_DEPLOYMENT.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/OFFLINE_DEPLOYMENT.md) — Physical dual-monitor setup and boot automation.
- [OPERATOR_GUIDE.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/OPERATOR_GUIDE.md) — Field operator manual and moderation.
- [TEST_PLAN.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/TEST_PLAN.md) — Test plan and execution report.
- [ACCEPTANCE_CRITERIA.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/ACCEPTANCE_CRITERIA.md) — Verification checklist against all requirements.
- [TROUBLESHOOTING.md](file:///c:/Users/USER/CODX/CocaCola_MasageWall/docs/TROUBLESHOOTING.md) — Recovery procedures and field fixes.
