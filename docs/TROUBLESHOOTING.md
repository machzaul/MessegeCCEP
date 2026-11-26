# Troubleshooting & Recovery Guide
## Interactive Word Wall 3D

### 1. Touchscreen Kiosk Shows "Server Lokal Tidak Terhubung"
- **Cause:** Node.js Express server is not running on port 3001.
- **Remedy:**
  1. Check if the server window is running.
  2. Double-click `scripts\start-server.bat`.
  3. Verify `http://localhost:3001/api/health` in a browser.

---

### 2. Both Browser Windows Open on the Same Monitor
- **Cause:** Windows display settings are set to **"Duplicate"** instead of **"Extend"**, or Display 2 was powered on after Windows booted.
- **Remedy:**
  1. Press `Win + P` on the keyboard.
  2. Select **"Extend"** (Perluas).
  3. Close existing browser windows (`scripts\stop-all.bat`).
  4. Run `scripts\start-all.bat`.

---

### 3. WebGL Canvas Fails or Shows a Blank Screen
- **Cause:** Low-spec GPU, missing graphics driver, or Remote Desktop Protocol (RDP) session active.
- **Remedy:**
  - The application automatically detects WebGL failure and falls back to `WallFallback2D`.
  - To manually switch to 2D Mode, click the "2D Mode" button at the bottom-right of the 3D Wall screen or add `?mode=2d` to the URL.
  - Update Intel UHD / AMD Radeon display drivers on the Windows Mini PC.

---

### 4. Database Corruption or Restoration from Backup
- **Cause:** Unexpected power loss without an uninterruptible power supply (UPS).
- **Remedy:**
  1. Open the Operator Dashboard at `http://localhost:3001/operator`.
  2. Navigate to **"Backup & Export CSV"**.
  3. Find the most recent healthy backup and click **"Pulihkan (Restore)"**.
  4. Alternatively, manually copy a `.db` file from the `backups/` folder to `data/wordwall.db`.
  5. Restart the server.

---

### 5. Recovering from an Inadvertent Submission Failure on the Kiosk
- If a visitor loses connection during submission, the form preserves their entered name and selected word so they do not have to retype everything.
- Staff can tap the subtle operator reset icon in the top right corner to instantly return to the Welcome state.
