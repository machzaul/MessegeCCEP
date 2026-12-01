import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { Contribution } from '../../types';

export interface CenturyWallHandle {
  arrive: (data: { name: string; word: string; t?: number }) => void;
  setScenario: (n: number | 'live') => void;
  setAuto: (on: boolean) => void;
}

interface CenturyWallV5CanvasProps {
  contributions: Contribution[];
  latestIncoming: Contribution | null;
  activeScenario?: number | 'live';
  onSimulateArrival?: () => void;
  stageWidth?: number;
  stageHeight?: number;
  logoScaleX?: number;
}

export interface WallItem {
  id?: number | string;
  word: string;
  name: string;
  t: number;
}

interface SlotState {
  it: WallItem | null;
  prev: WallItem | null;
  t: number;
  hl: number;
}

interface HeroState {
  it: WallItem;
  t: number;
  slot: number;
  done?: boolean;
}

interface CachedPlaque {
  c: HTMLCanvasElement;
  W: number;
  H: number;
  ox: number;
  oy: number;
  tw: number;
}

// 50 Official Words & Weights
export const WORDS_50 = [
  "Visionary", "Fearless", "Resilient", "Driven", "Bold", "Confident", "Focused", "Agile", "United", "Passionate",
  "Limitless", "Dynamic", "Innovative", "Ambitious", "Thriving", "Rising", "Momentum", "Impact", "Excellence", "Courage",
  "Winning", "Inspired", "Powerful", "Committed", "Breakthrough", "Berani", "Tangguh", "Gigih", "Melaju", "Bersatu",
  "Kompak", "Semangat", "Juara", "Hebat", "Tumbuh", "Maju", "Berdaya", "Beraksi", "Optimis", "Kreatif",
  "Inovatif", "Adaptif", "Produktif", "Unggul", "Sinergi", "Kolaborasi", "Terdepan", "Berkembang", "Menang", "Melangkah"
];

const WEIGHT_50 = [
  5, 6, 4, 9, 7, 7, 5, 4, 4, 4,
  7, 8, 6, 10, 10, 4, 5, 8, 8, 12,
  12, 10, 5, 10, 4, 6, 5, 4, 10, 12,
  10, 12, 12, 6, 5, 5, 6, 6, 9, 10,
  9, 10, 10, 6, 4, 10, 8, 6, 9, 7
];

const FIRST_NAMES = [
  'Rina', 'Andi', 'Dewi', 'Budi', 'Rizky', 'Maya', 'Fajar', 'Intan', 'Yoga', 'Nadia',
  'Hendra', 'Putri', 'Arif', 'Lina', 'Dimas', 'Tika', 'Reza', 'Ayu', 'Bayu', 'Citra',
  'Gilang', 'Nina', 'Wahyu', 'Rani', 'Agus', 'Sri', 'Eko', 'Wulan', 'Joko', 'Fitri',
  'Hadi', 'Indah', 'Kevin', 'Laras', 'Made', 'Nyoman', 'Oki', 'Pratiwi', 'Rudi', 'Siti',
  'Teguh', 'Umi', 'Vina', 'Wawan', 'Yanti', 'Zaki', 'Bagus', 'Dian', 'Galih', 'Hana',
  'Irfan', 'Jihan', 'Kurnia', 'Lukman', 'Mega', 'Nanda', 'Okta', 'Panji', 'Raka', 'Salsa',
  'Tomi', 'Ulfa', 'Yusuf', 'Ketut', 'Wayan', 'Cahya'
];

const LAST_NAMES = [
  '', '', '', ' S', ' P', ' K', ' W', ' R', ' A', ' H', ' N', ' M',
  ' Putra', ' Sari', ' Pratama', ' Wijaya', ' Lubis', ' Siregar', ' Nasution', ' Tanjung'
];

export const pickRandomWord = (): string => {
  let r = Math.random() * WEIGHT_50.reduce((a, b) => a + b, 0);
  for (let i = 0; i < WORDS_50.length; i++) {
    r -= WEIGHT_50[i];
    if (r < 0) return WORDS_50[i];
  }
  return WORDS_50[0];
};

export const fakeVisitorName = (): string => {
  const f = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const l = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return (f + l).toUpperCase().slice(0, 16);
};

// 30 Plaque reference slots with alternating zigzag stagger:
// Baris ganjil geser KIRI (-45/-50px), baris genap geser KANAN (+55px)
// menghasilkan ritme sarang lebah / brick staggered yang dinamis dan tidak kaku
export const SLOTS_BASE = [
  // Baris 1 (Row 0, dy = -355): Geser KIRI (-45px)
  { dx: -765, dy: -355, s: 64, max: 260, tilt: -0.060 },
  { dx: -405, dy: -360, s: 56, max: 290, tilt: -0.069 },
  { dx: -45, dy: -358, s: 56, max: 290, tilt: -0.079 },
  { dx: 315, dy: -355, s: 68, max: 280, tilt: -0.073 },
  { dx: 675, dy: -350, s: 68, max: 260, tilt: -0.076 },

  // Baris 2 (Row 1, dy = -225): Geser KANAN (+55px) -> selisih 100px dari baris 1
  { dx: -665, dy: -225, s: 60, max: 270, tilt: -0.063 },
  { dx: -305, dy: -222, s: 56, max: 290, tilt: -0.068 },
  { dx: 55, dy: -225, s: 62, max: 260, tilt: -0.054 },
  { dx: 415, dy: -228, s: 64, max: 270, tilt: -0.064 },
  { dx: 775, dy: -224, s: 64, max: 240, tilt: -0.056 },

  // Baris 3 (Row 2, dy = -95): Geser KIRI (-50px) -> selisih 105px dari baris 2
  { dx: -770, dy: -95, s: 62, max: 260, tilt: -0.063 },
  { dx: -410, dy: -98, s: 60, max: 280, tilt: -0.064 },
  { dx: -50, dy: -95, s: 56, max: 290, tilt: -0.061 },
  { dx: 310, dy: -92, s: 68, max: 285, tilt: -0.067 },
  { dx: 670, dy: -95, s: 64, max: 260, tilt: -0.052 },

  // Baris 4 (Row 3, dy = +35): Geser KANAN (+55px) -> selisih 105px dari baris 3
  { dx: -665, dy: 35, s: 64, max: 270, tilt: -0.056 },
  { dx: -305, dy: 38, s: 60, max: 260, tilt: -0.071 },
  { dx: 55, dy: 35, s: 68, max: 275, tilt: -0.067 },
  { dx: 415, dy: 32, s: 58, max: 260, tilt: -0.067 },
  { dx: 775, dy: 35, s: 64, max: 230, tilt: -0.052 },

  // Baris 5 (Row 4, dy = +165): Geser KIRI (-45px) -> selisih 100px dari baris 4
  { dx: -765, dy: 165, s: 68, max: 260, tilt: -0.078 },
  { dx: -405, dy: 162, s: 64, max: 275, tilt: -0.069 },
  { dx: -45, dy: 165, s: 68, max: 290, tilt: -0.078 },
  { dx: 315, dy: 168, s: 58, max: 275, tilt: -0.059 },
  { dx: 675, dy: 165, s: 60, max: 260, tilt: -0.059 },

  // Baris 6 (Row 5, dy = +295): Geser KANAN (+55px) -> selisih 100px dari baris 5
  { dx: -665, dy: 295, s: 68, max: 270, tilt: -0.068 },
  { dx: -305, dy: 292, s: 64, max: 260, tilt: -0.069 },
  { dx: 55, dy: 295, s: 58, max: 275, tilt: -0.073 },
  { dx: 415, dy: 298, s: 64, max: 265, tilt: -0.073 },
  { dx: 775, dy: 295, s: 68, max: 230, tilt: -0.078 },
];

// Fill sequence for 30 slots
export const FILL_30 = [
  15, 9, 6, 20, 1, 19, 22, 23, 29, 18,
  0, 21, 10, 3, 16, 5, 2, 25, 7, 28,
  11, 24, 26, 27, 13, 4, 8, 17, 12, 14
];

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const FONT = (size: number) => `900 ${size}px "The Bold Font", "Impact", sans-serif`;

export const CenturyWallV5Canvas = forwardRef<CenturyWallHandle, CenturyWallV5CanvasProps>(
  (
    {
      contributions,
      latestIncoming,
      activeScenario = 'live',
      stageWidth = 1920,
      stageHeight = 1152,
      logoScaleX = 0.76,
    },
    ref
  ) => {
    const W = stageWidth;
    const H = stageHeight;
    const cx = W / 2;
    const cy = H / 2;

    const rawSx = W / 1920;
    const rawSy = H / 1152;

    // Dynamic grid scaling
    const scaleGridX = Math.min(rawSx, Math.max(rawSy * 1.5, rawSx * 0.94));
    const scaleGridY = rawSy;
    const scaleFont = Math.min(scaleGridX * 0.65, scaleGridY * 1.25);

    // Uniform logo scale anchored to primary 2560x1024 layout; 1.18x for header items/logos, 1.23x specifically for CCEP logo
    const logoScale = Math.min(W / 2560, H / 1024);
    const headerScale = logoScale * 1.18;
    const ccepLogoHeight = Math.max(66, Math.round(114 * logoScale * 1.23));
    const ccepLogoWidth = Math.round(ccepLogoHeight * (1024 / 328) * logoScaleX);
    const rally2027LogoHeight = Math.max(36, Math.round(66 * headerScale));
    const rally2027LogoWidth = Math.round(rally2027LogoHeight * (1024 / 613));
    const rallyLogoHeight = Math.max(40, Math.round(74 * headerScale));
    const rallyLogoWidth = Math.round(rallyLogoHeight * (1024 / 689));

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);

    const [isArrivalActive, setIsArrivalActive] = useState<boolean>(false);
    const [displayCount, setDisplayCount] = useState<number>(0);
    const [latestText, setLatestText] = useState<string>('Waiting for the first word');

    const slotsRef = useRef<SlotState[]>(
      Array.from({ length: 30 }, () => ({ it: null, prev: null, t: 0, hl: 0 }))
    );
    const itemsRef = useRef<WallItem[]>([]);
    const heroRef = useRef<HeroState | null>(null);
    const queueRef = useRef<WallItem[]>([]);
    const cacheRef = useRef<Map<string, CachedPlaque>>(new Map());
    const nextFlipRef = useRef<number>(0);
    const reqIdRef = useRef<number>(0);
    const qRef = useRef<number>(1);

    // Staggered & balanced slot coordinates (shifted +36px down to preserve headroom under enlarged top header)
    const getResponsiveSlot = (idx: number) => {
      const base = SLOTS_BASE[idx];
      return {
        x: cx + base.dx * scaleGridX,
        y: cy + (base.dy + 36) * scaleGridY,
        s: Math.round(base.s * scaleFont),
        max: Math.round(base.max * scaleGridX),
        tilt: base.tilt,
      };
    };

    // Responsive plaque size calculation
    const sizeFor = (sl: { s: number; max: number }, word: string, g: CanvasRenderingContext2D): number => {
      g.font = FONT(sl.s);
      const w = g.measureText(word).width;
      if (w <= sl.max) return sl.s;
      return Math.max(Math.round(sl.s * 0.65), Math.floor((sl.s * sl.max) / w));
    };

    // Cache rendered word plaque with exact dimensions and baseline offsets
    const cachePlaque = (
      word: string,
      name: string,
      s: number,
      ghost: boolean
    ): CachedPlaque => {
      const q = qRef.current;
      const key = `${word}|${name}|${s}|${ghost ? 1 : 0}|${q}`;
      const hit = cacheRef.current.get(key);
      if (hit) return hit;

      const c = document.createElement('canvas');
      const x = c.getContext('2d');
      if (!x) {
        return { c, W: 1, H: 1, ox: 0, oy: 0, tw: 0 };
      }

      x.font = FONT(s);
      const tw = Math.ceil(x.measureText(word).width);
      const D = Math.max(6, Math.round(s * 0.13));
      const pad = Math.round(s * 0.75);
      const Wc = Math.ceil(tw + pad * 2 + s * 0.4);
      const Hc = Math.ceil(s * 2.5);

      c.width = Math.ceil(Wc * q);
      c.height = Math.ceil(Hc * q);
      x.scale(q, q);

      const ox = pad;
      const oy = Math.round(s * 1.25);

      x.save();
      x.translate(ox, oy);
      x.transform(1, 0, -0.2, 1, 0, 0);
      x.font = FONT(s);
      x.lineJoin = 'round';

      if (!ghost) {
        // Red neon glow
        x.shadowColor = 'rgba(255,20,20,0.95)';
        x.shadowBlur = s * 0.42;
        x.fillStyle = '#ff1a1a';
        x.fillText(word, D * 0.4, D * 0.6);
        x.shadowBlur = 0;

        // Extrusion layers (deep red to near black)
        for (let i = D; i > 0; i -= Math.max(1, D / 18)) {
          const k = i / D;
          x.fillStyle = `rgb(${Math.round(60 + 150 * (1 - k))},${Math.round(2 + 10 * (1 - k))},${Math.round(6 + 8 * (1 - k))})`;
          x.fillText(word, i * 0.4, i * 0.6);
        }

        // Red rim on extrusion edge
        x.strokeStyle = '#ff2a2a';
        x.lineWidth = Math.max(1.5, s * 0.02);
        x.strokeText(word, D * 0.4, D * 0.6);

        // Chrome face gradient
        const fg = x.createLinearGradient(0, -s * 0.8, 0, s * 0.04);
        fg.addColorStop(0, '#ffffff');
        fg.addColorStop(0.34, '#f1eeee');
        fg.addColorStop(0.48, '#b7b0b1');
        fg.addColorStop(0.52, '#6f6869');
        fg.addColorStop(0.62, '#d9d4d4');
        fg.addColorStop(0.85, '#ffffff');
        fg.addColorStop(1, '#cfc8c9');
        x.fillStyle = fg;
        x.fillText(word, 0, 0);
        x.strokeStyle = 'rgba(70,60,62,0.9)';
        x.lineWidth = Math.max(1, s * 0.012);
        x.strokeText(word, 0, 0);
      } else {
        x.fillStyle = 'rgba(255,255,255,0.07)';
        x.fillText(word, 0, 0);
        x.strokeStyle = 'rgba(255,255,255,0.22)';
        x.lineWidth = 1.5;
        x.strokeText(word, 0, 0);
      }
      x.restore();

      // Name tag: red skewed box under the right part of the word
      const ns = s * 0.36;
      x.font = FONT(ns);
      const nw = x.measureText(name).width;
      const bw = nw + ns * 1.3;
      const bh = ns * 1.2;
      const bx = Math.min(ox + tw - bw + s * 0.2, Wc - bw - 6);
      const by = oy + D * 0.55 + s * 0.02;

      x.save();
      x.translate(bx, by);
      x.transform(1, 0, -0.2, 1, 0, 0);

      if (!ghost) {
        x.shadowColor = 'rgba(255,0,0,0.7)';
        x.shadowBlur = ns * 0.6;
        const rg = x.createLinearGradient(0, 0, 0, bh);
        rg.addColorStop(0, '#ff1f2a');
        rg.addColorStop(1, '#a8000b');
        x.fillStyle = rg;
        x.fillRect(0, 0, bw, bh);
        x.shadowBlur = 0;
        x.fillStyle = '#5a0005';
        x.fillRect(D * 0.25, bh, bw, D * 0.3);
        x.strokeStyle = 'rgba(255,190,190,0.6)';
        x.lineWidth = 1.5;
        x.strokeRect(0.75, 0.75, bw - 1.5, bh - 1.5);
        const tg = x.createLinearGradient(0, bh * 0.15, 0, bh * 0.85);
        tg.addColorStop(0, '#ffffff');
        tg.addColorStop(0.55, '#f4f0f0');
        tg.addColorStop(1, '#cfc6c7');
        x.fillStyle = tg;
      } else {
        x.fillStyle = 'rgba(255,255,255,0.06)';
        x.fillRect(0, 0, bw, bh);
        x.strokeStyle = 'rgba(255,255,255,0.2)';
        x.lineWidth = 1;
        x.strokeRect(0, 0, bw, bh);
        x.fillStyle = 'rgba(255,255,255,0.3)';
      }

      x.font = `800 ${ns * 0.88}px "CCEP Rhythm Narrow", "Barlow Condensed", sans-serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(name, bw / 2, bh / 2 + 1);
      x.restore();

      const out: CachedPlaque = { c, W: Wc, H: Hc, ox, oy, tw };
      if (cacheRef.current.size > 200) {
        cacheRef.current.clear();
      }
      cacheRef.current.set(key, out);
      return out;
    };

    // Draw plaque centered precisely on (cx, cy)
    const drawPlaque = (
      g: CanvasRenderingContext2D,
      word: string,
      name: string,
      x: number,
      y: number,
      s: number,
      alpha: number,
      tilt: number,
      opts: { sy?: number; ghost?: boolean; glow?: number } = {}
    ) => {
      if (alpha <= 0.001) return;
      const cp = cachePlaque(word, name, Math.max(12, Math.round(s)), !!opts.ghost);
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, alpha));
      g.translate(x, y);
      g.rotate(tilt || 0);
      if (opts.sy != null) {
        g.scale(1, opts.sy);
      }
      if (opts.glow && opts.glow > 0) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.scale(1, 0.4);
        const Rr = cp.W * 0.6;
        const r = g.createRadialGradient(0, 0, 0, 0, 0, Rr);
        r.addColorStop(0, `rgba(255,60,40,${0.45 * opts.glow})`);
        r.addColorStop(1, 'rgba(255,60,40,0)');
        g.fillStyle = r;
        g.fillRect(-Rr, -Rr, Rr * 2, Rr * 2);
        g.restore();
      }
      // Precise horizontal & vertical visual center
      g.drawImage(cp.c, -(cp.ox + cp.tw / 2), -(cp.oy - s * 0.36), cp.W, cp.H);
      g.restore();
    };

    // Update panel count & ticker text
    const updatePanel = () => {
      const items = itemsRef.current;
      setDisplayCount(items.length);
      if (items.length > 0) {
        const top = items[0];
        setLatestText(`${top.name} \u2014 ${top.word}`);
      } else {
        setLatestText('Waiting for the first word');
      }
    };

    // Assign initial words into 30 slots
    const assignInitial = () => {
      const slots = slotsRef.current;
      slots.forEach((s) => {
        s.it = null;
        s.prev = null;
        s.t = 0;
        s.hl = 0;
      });

      const items = itemsRef.current;
      const n = Math.min(items.length, 30);
      for (let k = 0; k < n; k++) {
        const slotIdx = FILL_30[k];
        slots[slotIdx].it = items[k];
        slots[slotIdx].t = performance.now();
      }
    };

    // Flip random slot
    const flipRandom = (now: number) => {
      const items = itemsRef.current;
      if (items.length <= 30) return;
      const filledIndices: number[] = [];
      const slots = slotsRef.current;
      slots.forEach((s, i) => {
        if (s.it && s.hl < now) filledIndices.push(i);
      });
      if (!filledIndices.length) return;

      const idx = filledIndices[Math.floor(Math.random() * filledIndices.length)];
      const s = slots[idx];
      const onWall = new Set(slots.map((sl) => (sl.it ? sl.it.id || `${sl.it.word}|${sl.it.name}` : null)));
      const cands = items.filter(
        (it) => !onWall.has(it.id || `${it.word}|${it.name}`)
      );
      if (!cands.length) return;

      s.prev = s.it;
      s.it = cands[Math.floor(Math.random() * Math.min(cands.length, 120))];
      s.t = now;
    };

    // Target slot for new word landing (from 30 slots fill order)
    const getTargetSlot = (): number => {
      const slots = slotsRef.current;
      const empty = FILL_30.find((i) => !slots[i].it);
      if (empty != null) return empty;

      let best = 0;
      let bt = Infinity;
      slots.forEach((s, i) => {
        const tt = s.it ? s.it.t : 0;
        if (s.hl < performance.now() && tt < bt) {
          bt = tt;
          best = i;
        }
      });
      return best;
    };

    // Arrive new word
    const arrive = (e: { name: string; word: string; t?: number }) => {
      const it: WallItem = {
        name: String(e.name || '').toUpperCase().slice(0, 16),
        word: String(e.word || '').toUpperCase(),
        t: e.t || Date.now(),
      };

      if (heroRef.current) {
        queueRef.current.push(it);
        return;
      }

      itemsRef.current.unshift(it);
      heroRef.current = {
        it,
        t: performance.now(),
        slot: getTargetSlot(),
      };
      setIsArrivalActive(true);
      updatePanel();
    };

    // Scenario switcher matching 30 slots
    const loadScenario = (n: number) => {
      itemsRef.current = [];
      heroRef.current = null;
      queueRef.current = [];
      setIsArrivalActive(false);

      const now = Date.now();
      const generated: WallItem[] = [];
      for (let i = 0; i < n; i++) {
        generated.push({
          name: fakeVisitorName(),
          word: pickRandomWord().toUpperCase(),
          t: now - (i === 0 ? 20000 : (1 + Math.random() * 179) * 60000 * Math.min(1, i / 8 + 0.05)),
        });
      }

      generated.sort((a, b) => b.t - a.t);
      if (n > 0 && n <= 2) {
        generated[0].name = 'RINA K';
        generated[0].word = 'SEMANGAT';
        if (n === 2) {
          generated[1].name = 'ANDI PRATAMA';
          generated[1].word = 'FEARLESS';
        }
      }

      itemsRef.current = generated;
      assignInitial();
      updatePanel();
    };

    // Load Live contributions from API/DB
    const loadLiveContributions = (liveData: Contribution[]) => {
      const mapped: WallItem[] = liveData.map((c) => ({
        id: c.id,
        name: (c.visitor_name || 'ANON').toUpperCase().slice(0, 16),
        word: (c.word_text || 'PASSIONATE').toUpperCase(),
        t: new Date(c.created_at).getTime() || Date.now(),
      }));

      mapped.sort((a, b) => b.t - a.t);
      itemsRef.current = mapped;
      assignInitial();
      updatePanel();
    };

    // Expose API via ref
    useImperativeHandle(ref, () => ({
      arrive,
      setScenario: (n) => {
        if (typeof n === 'number') {
          loadScenario(n);
        } else {
          loadLiveContributions(contributions);
        }
      },
      setAuto: () => { },
    }));

    // Listen to live incoming from kiosk
    useEffect(() => {
      if (activeScenario === 'live' && latestIncoming) {
        arrive({
          name: latestIncoming.visitor_name,
          word: latestIncoming.word_text,
          t: new Date(latestIncoming.created_at).getTime() || Date.now(),
        });
      }
    }, [latestIncoming, activeScenario]);

    // Handle contributions update in live mode
    useEffect(() => {
      if (activeScenario === 'live') {
        loadLiveContributions(contributions);
      } else if (typeof activeScenario === 'number') {
        loadScenario(activeScenario);
      }
    }, [activeScenario, contributions]);

    // Main animation loop
    useEffect(() => {
      const cv = canvasRef.current;
      if (!cv) return;
      const g = cv.getContext('2d');
      if (!g) return;

      qRef.current = Math.min(window.devicePixelRatio || 1, W >= 3840 ? 1 : 2);
      cv.width = Math.round(W * qRef.current);
      cv.height = Math.round(H * qRef.current);

      const drawSlots = (now: number, dim: number) => {
        const slots = slotsRef.current;
        SLOTS_BASE.forEach((_, i) => {
          const sl = getResponsiveSlot(i);
          const s = slots[i];
          const bob = Math.sin((now / 1000) * 1.1 + i * 1.7) * (4 * scaleGridY);
          const t = Math.min(1, (now - s.t) / 700);

          if (!s.it) {
            // Subtle ghost plaque (0.3 alpha) centered at sl.x, sl.y + bob
            drawPlaque(
              g,
              'YOUR WORD',
              'SHARE A WORD',
              sl.x,
              sl.y + bob,
              sizeFor(sl, 'YOUR WORD', g),
              0.3 * dim * (0.75 + 0.25 * Math.sin((now / 1000) * 2 + i)),
              sl.tilt,
              { ghost: true }
            );
            return;
          }

          if (s.prev && t < 1) {
            // 3D Flip unfold
            const k = t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2;
            const it = t < 0.5 ? s.prev : s.it;
            drawPlaque(
              g,
              it.word,
              it.name,
              sl.x,
              sl.y + bob,
              sizeFor(sl, it.word, g),
              dim,
              sl.tilt,
              { sy: Math.max(0.02, ease(k)) }
            );
            return;
          }

          const hl = s.hl > now ? Math.min(1, (s.hl - now) / 500) : 0;
          const pulse = hl ? 0.6 + 0.4 * Math.sin((now / 1000) * 9) : 0;

          drawPlaque(
            g,
            s.it.word,
            s.it.name,
            sl.x,
            sl.y + bob,
            sizeFor(sl, s.it.word, g) * (1 + 0.08 * hl),
            hl ? 1 : dim,
            sl.tilt,
            { glow: pulse * hl }
          );

          if (hl) {
            // NEW tag above the fresh plaque centered precisely
            g.save();
            g.globalAlpha = hl;
            g.translate(sl.x, sl.y + bob);
            g.rotate(sl.tilt);
            const sz = sl.s * 0.22;
            g.font = `800 ${sz}px "CCEP Rhythm Narrow", "Barlow Condensed", sans-serif`;
            const w = g.measureText('NEW').width + sz * 1.1;
            g.fillStyle = '#ffffff';
            g.fillRect(-w / 2, -sl.s * 0.85, w, sz * 1.35);
            g.fillStyle = '#e4000f';
            g.textAlign = 'center';
            g.fillText('NEW', 0, -sl.s * 0.85 + sz * 1.0);
            g.restore();
          }
        });
      };

      const drawHero = (now: number) => {
        const hero = heroRef.current;
        if (!hero) return;
        const it = hero.it;
        const t = Math.max(0, (now - hero.t) / 1000);
        const HOLD = 4.4;
        const FLY = 0.9;
        const out = Math.max(0, Math.min(1, (t - HOLD) / FLY));
        const din = Math.min(1, t / 0.4) * (1 - out);

        // Dark dim backdrop
        g.fillStyle = `rgba(5,0,1,${0.7 * din})`;
        g.fillRect(0, 0, W, H);

        // Light streaks effect centered on cx (DEAD CENTER)
        if (t < 1.6) {
          const k = t / 1.6;
          g.save();
          g.globalCompositeOperation = 'lighter';
          const bw = 380 * scaleFont * (1 - k * 0.6);
          const b = g.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
          b.addColorStop(0, 'rgba(255,40,30,0)');
          b.addColorStop(0.5, `rgba(255,140,120,${0.4 * (1 - k)})`);
          b.addColorStop(1, 'rgba(255,40,30,0)');
          g.fillStyle = b;
          g.fillRect(cx - bw / 2, 0, bw, H);

          for (let i = 0; i < 42; i++) {
            const sxStreak = cx + Math.sin(i * 12.9898) * (620 * scaleGridX);
            const sp = 1500 + (i % 7) * 260;
            const len = (160 + (i % 5) * 90) * scaleGridY;
            const syStreak = -len + ((t * sp + i * 137) % (H + 300));
            const lg = g.createLinearGradient(0, syStreak, 0, syStreak + len);
            const al = 0.75 * (1 - k);
            lg.addColorStop(0, 'rgba(255,255,255,0)');
            lg.addColorStop(1, i % 3 ? `rgba(255,235,228,${al})` : `rgba(255,60,50,${al})`);
            g.fillStyle = lg;
            g.fillRect(sxStreak, syStreak, i % 4 ? 2 : 3, len);
          }
          g.restore();
        }

        // Drop in and bounce physics
        const kd = Math.min(1, t / 0.9);
        const c1 = 1.70158;
        const c3 = c1 + 1;
        const drop = 1 + c3 * Math.pow(kd - 1, 3) + c1 * Math.pow(kd - 1, 2);

        const heroFontBase = Math.min(220 * scaleFont, (W * 0.7) / Math.max(1, it.word.length * 0.6));
        g.font = FONT(heroFontBase);
        const big = Math.min(heroFontBase, (heroFontBase * (1100 * scaleGridX)) / Math.max(1, g.measureText(it.word).width));
        const sl = getResponsiveSlot(hero.slot);
        const e = ease(out);
        const small = sizeFor(sl, it.word, g);

        // GUARANTEED DEAD CENTER at cx when dropping in (e = 0)
        const x = cx + (sl.x - cx) * e;
        const y = cy - (1 - drop) * (700 * scaleGridY) + (sl.y - cy) * e;
        const s = big + (small - big) * e;
        const tilt = sl.tilt * e;

        if (t > 0.75 && t < 1.6) {
          const f = 1 - (t - 0.75) / 0.85;
          const rRadius = 600 * scaleFont;
          const r = g.createRadialGradient(cx, cy, 0, cx, cy, rRadius);
          r.addColorStop(0, `rgba(255,110,90,${0.5 * f})`);
          r.addColorStop(1, 'rgba(255,40,20,0)');
          g.save();
          g.globalCompositeOperation = 'lighter';
          g.fillStyle = r;
          g.fillRect(cx - rRadius, cy - rRadius, rRadius * 2, rRadius * 2);
          g.restore();
        }

        drawPlaque(g, it.word, it.name, x, y, Math.round(s), Math.min(1, t * 4), tilt, { glow: 1 - e });

        if (t > HOLD + FLY && !hero.done) {
          hero.done = true;
          const S = slotsRef.current[hero.slot];
          S.prev = null;
          S.it = it;
          S.t = -1e9;
          S.hl = now + 2000;
          setIsArrivalActive(false);
          updatePanel();
        }

        if (t > HOLD + FLY + 0.05) {
          heroRef.current = null;
          if (queueRef.current.length) {
            setTimeout(() => {
              const next = queueRef.current.shift();
              if (next) arrive(next);
            }, 600);
          }
        }
      };

      const frame = (now: number) => {
        reqIdRef.current = requestAnimationFrame(frame);
        g.setTransform(qRef.current, 0, 0, qRef.current, 0, 0);
        g.clearRect(0, 0, W, H);

        if (now > nextFlipRef.current) {
          flipRandom(now);
          nextFlipRef.current = now + 1400;
        }

        drawSlots(now, heroRef.current ? 0.25 : 1);
        if (heroRef.current) {
          drawHero(now);
        }
      };

      reqIdRef.current = requestAnimationFrame(frame);

      return () => {
        cancelAnimationFrame(reqIdRef.current);
      };
    }, [W, H, scaleGridX, scaleGridY, scaleFont, cx, cy]);

    // BroadcastChannel & window storage / postMessage sync for multi-tab
    useEffect(() => {
      let bc: BroadcastChannel | null = null;
      try {
        bc = new BroadcastChannel('woc-wall');
        bc.onmessage = (e) => {
          if (e.data && e.data.word) {
            arrive(e.data);
          }
        };
      } catch (_) { }

      const handleStorage = (e: StorageEvent) => {
        if (e.key === 'woc-wall' && e.newValue) {
          try {
            arrive(JSON.parse(e.newValue));
          } catch (_) { }
        }
      };

      const handleMessage = (e: MessageEvent) => {
        const d = e.data || {};
        if (d.cmd === 'scenario') loadScenario(d.n);
        if (d.cmd === 'add') arrive({ name: d.name || fakeVisitorName(), word: d.word || pickRandomWord() });
      };

      window.addEventListener('storage', handleStorage);
      window.addEventListener('message', handleMessage);

      return () => {
        bc?.close();
        window.removeEventListener('storage', handleStorage);
        window.removeEventListener('message', handleMessage);
      };
    }, []);

    return (
      <div
        ref={stageRef}
        className={`relative overflow-hidden bg-[#050001] select-none ${isArrivalActive ? 'arrival' : ''
          }`}
        style={{
          width: `${W}px`,
          height: `${H}px`,
          color: '#f2efef',
        }}
      >
        {/* Background KV layer: cover so background circles & artwork stay proportional without horizontal stretching */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: '#050001',
            backgroundImage: `url('/assets/backgrounds/wall-bg.png')`,
            backgroundPosition: 'center center',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
          }}
          aria-hidden="true"
        />

        {/* Ambient red neon glow centered at (cx, cy) */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            width: `${Math.round(1400 * scaleGridX)}px`,
            height: `${Math.round(950 * scaleGridY)}px`,
            background: 'radial-gradient(ellipse at center, rgba(228,0,15,0.35) 0%, rgba(228,0,15,0.12) 50%, transparent 75%)',
          }}
          aria-hidden="true"
        />

        {/* Corner glow accents to emphasize bottom and top red energy */}
        <div
          className="absolute left-0 bottom-0 pointer-events-none"
          style={{
            width: `${Math.round(650 * scaleGridX)}px`,
            height: `${Math.round(400 * scaleGridY)}px`,
            background: 'radial-gradient(circle at bottom left, rgba(228,0,15,0.30) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute right-0 bottom-0 pointer-events-none"
          style={{
            width: `${Math.round(650 * scaleGridX)}px`,
            height: `${Math.round(400 * scaleGridY)}px`,
            background: 'radial-gradient(circle at bottom right, rgba(228,0,15,0.30) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />

        {/* Dynamic 3D Word Canvas Field (30 Slots) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none z-10"
          style={{ width: `${W}px`, height: `${H}px` }}
          aria-label="Words from the CCEP Indonesia team"
        />

        {/* Top Header */}
        <header
          className="absolute left-0 right-0 flex items-center justify-between z-20 pointer-events-none"
          style={{
            top: `${Math.max(22, Math.round(42 * rawSy))}px`,
            padding: `0 ${Math.max(36, Math.round(64 * rawSx))}px`,
          }}
        >
          <img
            src="/assets/logos/ccep-logo.png"
            alt="Coca-Cola Europacific Partners Indonesia"
            width={1024}
            height={328}
            style={{
              width: `${ccepLogoWidth}px`,
              height: `${ccepLogoHeight}px`,
            }}
            className="shrink-0 max-w-none object-fill"
          />
          <div className="flex items-center shrink-0" style={{ gap: `${Math.round(24 * headerScale)}px` }}>
            <div
              className="flex items-center font-label font-extrabold uppercase text-[#f2efef]"
              style={{
                gap: `${Math.round(10 * headerScale)}px`,
                fontSize: `${Math.max(16, Math.round(20 * headerScale))}px`,
                letterSpacing: '0.22em',
              }}
            >
              <i
                className="rounded-full bg-[#e4000f] shadow-[0_0_12px_#e4000f] animate-pulse inline-block"
                style={{
                  width: `${Math.max(10, Math.round(12 * headerScale))}px`,
                  height: `${Math.max(10, Math.round(12 * headerScale))}px`,
                }}
              />
              LIVE
            </div>
            <div
              className="flex items-center bg-[rgba(10,0,2,0.7)] border border-[rgba(255,220,215,0.18)] rounded-[2px]"
              style={{
                gap: `${Math.round(12 * headerScale)}px`,
                height: `${Math.max(44, Math.round(58 * headerScale))}px`,
                padding: `0 ${Math.round(20 * headerScale)}px`,
              }}
            >
              <b
                className="font-display font-normal leading-none tabular-nums text-white"
                style={{ fontSize: `${Math.max(24, Math.round(34 * headerScale))}px` }}
              >
                {displayCount.toLocaleString('en-US')}
              </b>
              <span
                className="font-label font-extrabold uppercase text-[#b3a8a9] leading-[1.05]"
                style={{
                  fontSize: `${Math.max(13, Math.round(16 * headerScale))}px`,
                  letterSpacing: '0.2em',
                }}
              >
                Words<br />shared
              </span>
            </div>
            <img
              src="/assets/logos/sales-rally-2027.png"
              alt="Sales Rally 2027"
              width={1024}
              height={613}
              style={{
                width: `${rally2027LogoWidth}px`,
                height: `${rally2027LogoHeight}px`,
                aspectRatio: '1024 / 613',
              }}
              className="shrink-0 max-w-none object-contain rounded-[2px]"
            />
            <img
              src="/assets/logos/sales-rally-100.png"
              alt="100 years of growth in Indonesia"
              width={1024}
              height={689}
              style={{
                width: `${rallyLogoWidth}px`,
                height: `${rallyLogoHeight}px`,
                aspectRatio: '1024 / 689',
              }}
              className="shrink-0 max-w-none object-contain"
            />
          </div>
        </header>

        {/* Bottom Left Status Hint */}
        <div
          className="absolute flex items-center font-label font-extrabold uppercase text-[#b3a8a9] z-20 pointer-events-none"
          style={{
            left: `${Math.max(36, Math.round(72 * rawSx))}px`,
            bottom: `${Math.max(30, Math.round(70 * rawSy))}px`,
            gap: `${Math.round(14 * scaleFont)}px`,
            fontSize: `${Math.max(13, Math.round(17 * scaleFont))}px`,
            letterSpacing: '0.22em',
          }}
        >
          <i
            className="bg-[#e4000f] rotate-45 inline-block"
            style={{
              width: `${Math.round(9 * scaleFont)}px`,
              height: `${Math.round(9 * scaleFont)}px`,
            }}
          />
          <span>Century Wall</span>
          <i
            className="bg-[#e4000f] rotate-45 inline-block"
            style={{
              width: `${Math.round(9 * scaleFont)}px`,
              height: `${Math.round(9 * scaleFont)}px`,
            }}
          />
          <span className="text-white font-bold">{latestText}</span>
        </div>

        {/* Bottom Right Tagline */}
        <div
          className="absolute text-right font-body text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)] z-20 pointer-events-none"
          style={{
            right: `${Math.max(36, Math.round(72 * rawSx))}px`,
            bottom: `${Math.max(26, Math.round(66 * rawSy))}px`,
            fontSize: `${Math.max(22, Math.round(38 * scaleFont))}px`,
            lineHeight: 1.32,
          }}
        >
          Share a Word<br />Share a Bright Tomorrow
          <small
            className="block font-label font-extrabold uppercase text-[#b3a8a9]"
            style={{
              marginTop: `${Math.round(14 * rawSy)}px`,
              fontSize: `${Math.max(12, Math.round(17 * scaleFont))}px`,
              letterSpacing: '0.24em',
            }}
          >
            at the <b className="text-[#ff2b36] font-extrabold">Words of a Century</b> tablet · foyer
          </small>
        </div>
      </div>
    );
  }
);

CenturyWallV5Canvas.displayName = 'CenturyWallV5Canvas';
