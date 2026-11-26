# Real-Time Event & API Protocol
## Interactive Word Wall 3D

### 1. REST API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/health` | Service uptime and offline status | None |
| `GET` | `/api/config` | Kiosk parameters and current wall state | None |
| `GET` | `/api/words` | Returns 100 Indonesian vocabulary words | None |
| `POST` | `/api/contributions` | Submits visitor name & selected word | None (Zod validated) |
| `GET` | `/api/contributions` | Returns contributions for 3D wall display | None |
| `POST` | `/api/operator/login` | Verifies operator PIN | None |
| `POST` | `/api/operator/pause` | Pauses 3D wall updates | Operator PIN |
| `POST` | `/api/operator/resume` | Resumes 3D wall updates | Operator PIN |
| `POST` | `/api/operator/clear-wall` | Resets visual composition watermark | Operator PIN |
| `POST` | `/api/operator/moderate` | Hides or approves a contribution | Operator PIN |
| `POST` | `/api/operator/words/:id/toggle` | Toggles vocabulary word availability | Operator PIN |
| `GET` | `/api/operator/export` | Downloads full database CSV export | Operator PIN |
| `POST` | `/api/operator/backups` | Creates hot SQLite backup | Operator PIN |
| `POST` | `/api/operator/restore` | Restores SQLite database from backup | Operator PIN |

---

### 2. Socket.IO Real-Time Events

#### Server -> Client
- `contribution:new`: Broadcast when a new contribution is persisted.
  ```json
  {
    "id": 42,
    "visitor_name": "Rizky Pratama",
    "word_id": 1,
    "word_text": "SEMANGAT",
    "word_category": "Semangat & Aksi",
    "created_at": "2026-10-28T06:00:00.000Z",
    "moderation_status": "approved",
    "display_order": 42
  }
  ```
- `wall:sync`: Sent when the wall reconnects or asks for a full state refresh.
- `wall:status`: Broadcasts `{ isPaused, watermarkId, totalCount, activeCount }`.
- `operator:pause`: Informs wall that operator paused contributions.
- `operator:resume`: Informs wall that operator resumed contributions.
- `wall:clear`: Triggers visual reset to clear canvas for a new session.
- `contribution:moderated`: Informs wall to hide or show an updated contribution.

#### Client -> Server
- `wall:request_sync`: Client requests full synchronization upon reconnect or page load.
