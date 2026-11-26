# Architecture Design Document
## Interactive Word Wall 3D

### 1. High-Level Architecture Diagram
```
+-----------------------------------------------------------------------------------+
|                            WINDOWS MINI PC (OFFLINE)                              |
|                                                                                   |
|  +-------------------------+                           +-----------------------+  |
|  |   DISPLAY 1 (MONITOR)   |                           |  DISPLAY 2 (MONITOR)  |  |
|  |  Touchscreen Kiosk UI   |                           |   3D Hero Word Wall   |  |
|  |   Route: /input         |                           |     Route: /wall      |  |
|  | Chrome Kiosk Window (1) |                           | Chrome Kiosk Win (2)  |  |
|  +------------+------------+                           +-----------+-----------+  |
|               |                                                    |              |
|               | HTTP POST /contributions                           | Socket.IO    |
|               | Idempotency Key                                    | Events       |
|               v                                                    v              |
|  +-----------------------------------------------------------------------------+  |
|  |                         LOCAL NODE.JS & EXPRESS SERVER                      |  |
|  |                         Port: 3001 | Host: 127.0.0.1                        |  |
|  |                                                                             |  |
|  |   [API Router]  <--->  [ContributionService]  <--->  [Socket.IO Server]     |  |
|  |         |                       |                             |             |  |
|  |         v                       v                             v             |  |
|  |   [Zod Validation]      [better-sqlite3 WAL]          [Broadcast Events]    |  |
|  +---------------------------------+-------------------------------------------+  |
|                                    |                                              |
|                                    v                                              |
|                      +--------------------------+                                 |
|                      |  SQLite DB: wordwall.db  |                                 |
|                      |  - words (100 seeded)    |                                 |
|                      |  - contributions         |                                 |
|                      |  - settings (watermark)  |                                 |
|                      |  - audit_logs            |                                 |
|                      +--------------------------+                                 |
+-----------------------------------------------------------------------------------+
```

### 2. Frontend Subsystems
- **Input Station (`/input`):**
  - Modular 5-state React state machine (`WELCOME` -> `NAME_ENTRY` -> `WORD_SELECTION` -> `CONFIRMATION` -> `SUCCESS`).
  - Native touchscreen virtual keyboard with Web Audio synthesized click feedback.
  - Zero external CDN dependencies; all fonts (Outfit WOFF/TTF) and Lucide icons bundled locally.
- **Hero 3D Word Wall (`/wall`):**
  - React Three Fiber (`@react-three/fiber`) & Three.js with `@react-three/drei` Troika SDF text geometry.
  - `SpatialLayoutManager`: Deterministic sunflower spiral & depth-stratified placement algorithm.
  - Smooth GSAP interpolation for incoming word arrivals.
  - Automatic fallback to hardware-accelerated 2D canvas (`WallFallback2D`) if WebGL is disabled or unsupported.
- **Operator Dashboard (`/operator`):**
  - Authenticated via SHA/PIN header (`x-operator-pin: 1234`).
  - Real-time telemetry, moderation toggles, word vocabulary switch, and database backup controls.

### 3. Backend Subsystems
- **Express 5 Server:** Hosts static production bundle from `dist/` and provides REST endpoints under `/api`.
- **Socket.IO:** Real-time bi-directional event bus coordinating instant word broadcasts, pauses, and composition resets.
- **SQLite Engine (`better-sqlite3`):** High-speed embedded SQL storage configured with Write-Ahead Logging (`WAL`) mode and foreign keys enabled.
