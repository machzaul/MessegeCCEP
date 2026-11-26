# Figma Design Specification — Coca-Cola Sales Rally 2027 (Wall Message)

**Source:** Figma File `76HL0uoCG0EkUvx4NTmdFR` — Page `↳ Wall Message` (`node-id=123:113`)  
**Scope:**
- **Tablet Kiosk (`Words of a Century v5 · Tablet 1180×820 · 50 kata spreadsheet`, `382:1249`)**
- **TV Wall (`Century Wall v6 · TV 1920×1080 · 50 kata spreadsheet`, `382:1241`)**
- **Component Libraries (`590:2`, `594:293`)**

---

## 1. Design Overview

An interactive dual-screen installation for **Coca-Cola Europacific Partners Indonesia — Sales Rally 2027 (100 Years of Growth in Indonesia / Unstoppable 100 · `#TERUSMELESAT`)**:
1. **Tablet Input Kiosk (`1180×820`)**: Visitors enter their name (`max 16 chars` in Figma; `maxNameLength` configurable), select one inspiring word from 50+ words across 6 categories (`COURAGE`, `DRIVE`, `GROWTH`, `UNITY`, `SPIRIT`, `WINNING`), inspect their custom 3D bottle-cap trophy plaque with `AUTO` / `FRONT` / `FLIP` controls, and launch it to the Century Wall.
2. **TV Century Wall (`1920×1080`)**: Dark obsidian-crimson gallery canvas (`#050001`) with a radial halftone dot/light-beam backdrop, central **Unstoppable 100** bottle-cap insignia (with floor reflection), live header (`CCEP Logo`, `LIVE` pulse dot, `WORDS SHARED` counter, `Sales Rally 100` badge), footer (`CENTURY WALL ◆ LATEST · <NAME> — <WORD>`), bottom-right share tag (`Share a Word / Share a Bright Tomorrow`), and skewed 3D chrome-and-red-plaque word slots (`Wall Plaque`) with ghost placeholder slots when empty and a dramatic center hero spotlight + `NEW` badge when a new word arrives.

---

## 2. Page and Frame Inventory

### 2.1 Tablet Kiosk (`Words of a Century v5 · Tablet 1180×820`, `382:1249`)
| Frame | Node ID | Dimensions | Route / State |
|---|---|---|---|
| `Home` | `382:1250` | `1180×820` | `InputStation` → `WELCOME` |
| `Nama · Kosong` | `382:1251` | `1180×820` | `InputStation` → `NAME_ENTRY` (empty) |
| `Nama · Terisi` | `382:1252` | `1180×820` | `InputStation` → `NAME_ENTRY` (filled) |
| `Pilih kata` | `382:1253` | `1180×820` | `InputStation` → `WORD_SELECTION` (default) |
| `Pilih kata · Terpilih` | `382:1254` | `1180×820` | `InputStation` → `WORD_SELECTION` (selected + floating `NEXT` CTA) |
| `Konfirmasi 3D` | `382:1255` | `1180×820` | `InputStation` → `CONFIRMATION` |
| `Send to Wall` | `382:1256` | `1180×820` | `InputStation` → `CONFIRMATION` (`isSubmitting` / `isLaunching`) |
| `Terkirim` | `382:1257` | `1180×820` | `InputStation` → `SUCCESS` |

### 2.2 TV Wall (`Century Wall v6 · TV 1920×1080`, `382:1241`)
| Frame | Node ID | Dimensions | State |
|---|---|---|---|
| `Kosong · 0 kata` | `382:1242` | `1920×1080` | 0 contributions (10 ghost `YOUR WORD / SHARE A WORD` slots) |
| `Baru mulai · 1 kata` | `382:1243` | `1920×1080` | 1 live plaque + 9 ghost slots |
| `Baru mulai · 2 kata` | `382:1244` | `1920×1080` | 2 live plaques + 8 ghost slots |
| `Ramai · 650 kata` | `382:1245` | `1920×1080` | All 10 visible perspective slots populated |
| `Sangat ramai · 2.400 kata` | `382:1246` | `1920×1080` | Populated wall with formatted counter (`2,400`) |
| `Kata masuk` | `382:1247` | `1920×1080` | Dimmed backdrop (`radial-gradient`) + Center Hero Plaque (`200px`) |
| `Setelah masuk` | `382:1248` | `1920×1080` | Settled into wall slot with white `NEW` badge above word |

---

## 3. Component Inventory

- **Kiosk Components (`590:2`)**:
  - `Kiosk Header` (`590:101`): `1094×46`, CCEP Logo (`275×46`) left, Sales Rally 100 (`156×46`) right.
  - `Step Indicator` (`590:98`): `STEP 1 / 3` (`Barlow Condensed`, `16.6px`, `tracking: 3.6px`, `#EFECEB` + `#A59B9C`).
  - `Back` (`591:31`): `66×66` circle (`rounded-[33px]`), `bg-[rgba(11,2,4,0.55)]`, `border-[rgba(239,236,235,0.16)]`, `Icon/Back` (`27×27`).
  - `Button` (`590:43`):
    - `Primary`: `h-[66px]`, `rounded-[2px]`, gradient `linear-gradient(180deg, #ff1a24 0%, #e4000f 55%, #a8000b 100%)`, `drop-shadow(0 10px 14px rgba(227,0,15,0.45))`, `Lilita One 21px uppercase tracking-[1px]`.
    - `Ghost`: `h-[66px]`, `rounded-[2px]`, `border-2 border-[rgba(239,236,235,0.16)]`, `Lilita One 21px uppercase tracking-[1px]`.
  - `Name Field` (`590:97`): `h-[94px]`, `rounded-[2px]`, `bg-[rgba(11,2,4,0.7)]`, `border-2 border-[#e4000f]`, `drop-shadow(0 0 12px rgba(227,0,15,0.25))`, `Lilita One 38px uppercase`, red vertical caret (`3×50`), right counter `0/16`.
  - `Keyboard` (`591:47`): `w-[1094px]`, `rounded-[11.6px]`, gradient `from-[#f0101c] via-[#c4000c] to-[#8e0008]`, `shadow-[0_18px_40px_rgba(227,0,15,0.35)]`.
    - `Letter` key: `90×65`, `bg-[rgba(40,0,3,0.28)]`, `border-[rgba(255,255,255,0.22)]`, `rounded-[3px]`, `Lilita One 22px`. Includes `-` and `'` on Row 3.
    - `Wide` (Delete): `171×65`, `Icon/Delete` + `Delete` (`Barlow Condensed 17.5px`).
    - `Delete all`: `206×65`, `Barlow Condensed 17.5px`.
    - `Space`: `519×65`, `Barlow Condensed 17.5px tracking-[3.5px]`.
    - `Go` (NEXT): `317×65`, solid `#FFFFFF`, text `#E4000F` (`Lilita One 21px`) + red arrow icon; `opacity-35` when empty.
  - `Category Chip` (`590:81`): `h-[52px]`, `rounded-[2px]`, `Barlow Condensed 17.5px tracking-[2.4px]`. Default: `bg-[rgba(11,2,4,0.5)] border-[rgba(239,236,235,0.16)] text-[#efeceb]`; Selected: `bg-[#efeceb] border-[#efeceb] text-[#050001]`.
  - `Word Tile` (`590:86`): `h-[66px]`, `rounded-[2px]`, `Lilita One 21.5px tracking-[0.65px]`. Default: `bg-[rgba(10,1,2,0.82)] border-[rgba(239,236,235,0.16)] text-[#efeceb]`; Selected: red gradient `from-[#ff1a24] via-[#e4000f] to-[#a8000b]` + `border-[#ffb0a6]` + red glow.
  - `Viewer Tool` (`590:62`): `68×68` circle button + `Barlow Condensed 16px tracking-[2.5px]` label (`AUTO`, `FRONT`, `FLIP`). Active: `bg-[#e4000f] border-[#ff9c90] drop-shadow(0 0 11px rgba(227,0,15,0.5))`.

- **TV Wall Components (`594:293`)**:
  - `Wall Header` (`594:305`): `CCEP Logo` (`335×56`), `Live` dot (`11×11`) + `LIVE`, `Counter` box (`bg-[rgba(10,0,2,0.7)] border-[rgba(255,220,215,0.18)]`), `Sales Rally 100` (`176×52`).
  - `Wall Plaque` (`594:302`): Skewed (`skew-x-[-11.31deg]`, `scale-y-98`, slot tilt `-4.58deg` to `+4.58deg`), `Anton` chrome-gradient uppercase word with `4px 6px 0 #9e000d, 0 0 34px rgba(255,20,20,0.85)` shadow + overlapping bottom-right red gradient `Name tag` (`from-[#ff2b36] to-[#c6000d]`).
  - `New Badge` (`594:303`): White rectangle (`59×32`) with red/dark `NEW` text above newly landed plaque.
  - `Wall Footer · Latest` (`594:315`): Red rotated diamond (`10×10`) + `CENTURY WALL` + diamond + `LATEST · <NAME> — <WORD>`.
  - `Wall Share Tag` (`594:320`): `Share a Word / Share a Bright Tomorrow` (`Lilita One 38px`) + `AT THE WORDS OF A CENTURY TABLET · FOYER` (`Barlow Condensed 17px`).

---

## 4. Typography Specifications

| Token | Font Family | Weights / Styles | Usage |
|---|---|---|---|
| `display` | `Lilita One` | `400` (Regular) | Headlines (`51px`, `44px`, `42.5px`, `56.6px`, `41.3px`), Buttons (`21px`), Word Tiles (`21.5px`), Keyboard letters (`22px`), Name input (`38px`), Wall counter (`30px`) |
| `body` | `DM Sans` | `400`, `500`, `700` | Supporting copy (`20.8px`, `19.1px`, `17.5px`), Search placeholder (`20px`) |
| `label` | `Barlow Condensed` | `400`, `600`, `700` | Eyebrows (`16.6px tracking-[4.65px]`), Step indicator (`16.6px tracking-[3.6px]`), Category chips (`17.5px tracking-[2.4px]`), Footer & meta (`16.6px–17.5px tracking-[3px–4px]`) |
| `plaque` | `Anton` | `400` (Regular) | TV Wall 3D-style Chrome Plaques (`72px–88px`, Hero `200px`) & Name tags (`26px–32px`, Hero `72.5px`) |

---

## 5. Color Palette

- **Background Base**: `#050001` (Obsidian Crimson Black)
- **Primary Brand Red**: `#E40009` / `#E4000F`
- **Bright Red Gradient Start**: `#FF1A24` / `#FF2B36`
- **Deep Red Gradient End**: `#A8000B` / `#C6000D` / `#8E0008`
- **Warm Chrome White**: `#EFECEB` / `#F2EFEF`
- **Muted Warm Gray**: `#A59B9C` / `#B3A8A9` / `#8A7F80` / `#D8CFCF`
- **Card / Well Surface**: `rgba(11, 2, 4, 0.55)` – `rgba(10, 1, 2, 0.82)`
- **Subtle Border**: `rgba(239, 236, 235, 0.16)`
- **Selected Tile Border**: `#FFB0A6` / `#FF9C90`

---

## 6. Unclear or Missing Information

- `NEEDS CLARIFICATION`: The Figma `Words of a Century v5` file shows `0/16` max name length and 50 spreadsheet words (`COURAGE`, `DRIVE`, `GROWTH`, `UNITY`, `SPIRIT`, `WINNING`), while the existing SQLite backend seeds 100 words (`server/database/seed-words.ts`) and defaults `maxNameLength` to `24`. Per project rules, database schemas and existing seed words are preserved (`ALL` + dynamic categories from API), while the UI supports both seamlessly.
- `NEEDS CLARIFICATION`: Figma MCP rate limit was reached on the Starter plan after inspecting all 8 Tablet frames and 5 TV Wall v6 frames + downloading all 16 unique assets. Any secondary pages (`Employee`, `Guest`, `Coke It Up`) are out of scope.
