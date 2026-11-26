# Offline Deployment & Windows Dual-Monitor Guide
## Interactive Word Wall 3D

### 1. Preparation & Offline Verification
This installation requires **ZERO internet connection** at runtime. All assets, fonts (`Outfit-*.woff`, `SegoeUI.ttf`), icons (Lucide React), libraries, and styles are bundled locally within the project.

To verify offline operation:
1. Disconnect Ethernet cable and turn off Wi-Fi on the Windows Mini PC.
2. Open terminal and run: `npm test`
3. Launch `scripts\start-all.bat`. All features will function completely.

---

### 2. Windows Display Setup (Dual-Monitor Extended Mode)
1. Connect **Display 1 (Touchscreen)** to Mini PC HDMI/DisplayPort 1.
2. Connect **Display 2 (3D Wall/Projector)** to Mini PC HDMI/DisplayPort 2.
3. On Windows desktop, press `Win + P` and select **Extend** (Perluas).
4. Right-click Desktop -> **Display Settings**:
   - Set Display 1 as Primary (`1920x1080` or `3840x2160`, Scale 100%).
   - Position Display 2 directly to the right of Display 1.
   - Note the resolution and coordinate bounds (e.g., Display 2 starts at $X = 1920, Y = 0$).

---

### 3. Automated Single-Click Startup
We provide an automated batch launcher that compiles production files (if needed), starts the local Node.js server, and launches two separate browser kiosk instances positioned on their respective monitors:

Double click:
```cmd
scripts\start-all.bat
```

What happens automatically:
1. Verifies local `dist\` production assets.
2. Starts the Node.js Express server on `http://127.0.0.1:3001`.
3. Waits for `http://localhost:3001/api/health` to return `status: ok`.
4. Executes `scripts\launch-kiosk-displays.ps1`.
5. Screen 1 opens in fullscreen Kiosk mode at $(0, 0)$ displaying `http://localhost:3001/input`.
6. Screen 2 opens in fullscreen Kiosk mode at $(X_{Disp2}, Y_{Disp2})$ displaying `http://localhost:3001/wall`.
7. Each browser runs with an isolated profile (`--user-data-dir`) to prevent session collision.

---

### 4. Windows Startup Automation (Auto-Launch on Boot)
To make the installation automatically start when the Windows Mini PC powers on:
1. Press `Win + R`, type `shell:startup`, and press Enter.
2. In the Startup folder, right-click -> **New Shortcut**.
3. Target: `C:\Users\USER\CODX\CocaCola_MasageWall\scripts\start-all.bat`
4. Set "Run: Minimized" in the shortcut properties.
5. In Windows Settings -> Accounts -> Sign-in options, enable **Automatic Sign-In** so Windows boots straight to the desktop without a password prompt.

---

### 5. Graceful Shutdown & Maintenance
- To close the installation: Run `scripts\stop-all.bat` or press `Alt + F4` on kiosk windows.
- To access the Operator Panel on any machine connected to local LAN or directly on the Mini PC: Open `http://localhost:3001/operator` and enter PIN `1234`.
