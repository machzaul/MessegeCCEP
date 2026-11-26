# Database Design & Schema Documentation
## Interactive Word Wall 3D — SQLite Specification

### 1. Database Location & Storage Engine
- **File Location:** `data/wordwall.db`
- **Engine:** SQLite 3 via `better-sqlite3`
- **Journal Mode:** Write-Ahead Logging (`PRAGMA journal_mode = WAL;`)
- **Foreign Key Constraints:** Enabled (`PRAGMA foreign_keys = ON;`)

### 2. Entity Relational Schema

#### Table: `words`
Stores the predefined Indonesian vocabulary list (seeded with exactly 100 entries).
```sql
CREATE TABLE IF NOT EXISTS words (
  id INTEGER PRIMARY KEY,
  text TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_words_category ON words(category);
```

#### Table: `contributions`
Stores visitor submissions. One submission per visitor per word selection.
```sql
CREATE TABLE IF NOT EXISTS contributions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_name TEXT NOT NULL,
  word_id INTEGER NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  moderation_status TEXT NOT NULL DEFAULT 'approved',
  display_order INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY(word_id) REFERENCES words(id)
);
CREATE INDEX IF NOT EXISTS idx_contrib_idempotency ON contributions(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_contrib_created ON contributions(created_at);
CREATE INDEX IF NOT EXISTS idx_contrib_status ON contributions(moderation_status);
```

#### Table: `settings`
Stores dynamic runtime configuration and watermarks.
```sql
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

#### Table: `audit_logs`
Stores operational audit events for accountability.
```sql
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT
);
```

### 3. Idempotency & Concurrency Strategy
- `idempotency_key` is generated on the client as a unique token (`kiosk-<timestamp>-<random>`).
- If network jitter causes duplicate POST requests, SQLite's unique index immediately triggers a fast lookup returning the original record with `{ isDuplicate: true }`.
- No duplicate database rows are ever created.

### 4. Watermark & Data Preservation
- When the operator triggers "Clear Wall View", the system records the current maximum `id` in `settings` under key `wall_clear_watermark`.
- The 3D wall filters for items where `id > watermark`.
- 100% of the historical records remain untouched in SQLite and are fully exported during CSV generation.
