# Operator & Field Technician Guide
## Interactive Word Wall 3D

### 1. Accessing the Operator Panel
1. Open any browser window on the Mini PC or local network and navigate to:
   `http://localhost:3001/operator`
2. Enter the Operator PIN:
   - Default PIN: `1234` (configurable via `OPERATOR_PIN` environment variable).
3. The dashboard will unlock and automatically refresh telemetry every 5 seconds.

---

### 2. Common Event Operations

#### Pausing the 3D Wall (Crowd Control)
- If the event host is giving a speech or stage presentation, click **"Jeda Dinding Sementara (Pause Wall)"**.
- The Touchscreen Kiosk will display a polite notice informing visitors that submissions are briefly paused.
- The 3D Wall will display a subtle "Dinding Dijeda Operator" badge.
- Click **"Lanjutkan Dinding (Resume Wall)"** when ready to reopen submissions.

#### Resetting the 3D Wall for a New Session ("Clear Visual Wall")
- To clear the visual composition for Day 2 or a new batch of attendees, click **"Bersihkan Tampilan Visual Dinding"**.
- Confirm the dialog.
- The 3D Wall will smoothly transition to a fresh canvas.
- **IMPORTANT:** This action sets a visual watermark. It does **NOT** delete any historical visitor data from the SQLite database.

#### Moderating Inappropriate Content
- Navigate to the **"Moderasi Kontribusi"** tab.
- Find the visitor's record in the live feed.
- Click the **"Sembunyikan"** (Hide) button.
- The contribution will immediately disappear from the 3D Wall in real-time.
- If hidden by mistake, click **"Tampilkan"** to restore it.

#### Managing the 100 Indonesian Words
- Navigate to the **"Kelola 100 Kata"** tab.
- Click the **"Aktif / Nonaktif"** toggle next to any word to remove it from the visitor's kiosk selection without restarting the server.

#### Exporting Visitor Contributions to CSV
- Navigate to the **"Backup & Export CSV"** tab.
- Click **"Unduh File CSV Sekarang"**.
- A standard `.csv` file will download containing `ID`, `Visitor Name`, `Selected Word`, `Category`, `Timestamp (UTC)`, and `Status`.

#### Hot Database Backups
- Click **"+ Buat Backup Sekarang"** at the start and end of every event day.
- A snapshot is created in `backups/wordwall-backup-<timestamp>.db`.
- To restore from an earlier backup, click **"Pulihkan (Restore)"** next to the desired backup entry.
