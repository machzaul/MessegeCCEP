import React, { useEffect, useRef, useState } from 'react';
import { Contribution } from '../../types';
import { experienceCopy } from '../../config/experienceCopy';
import { KioskHeader } from '../../components/KioskHeader';

interface SuccessScreenProps {
  contribution: Contribution | null;
  onReset: () => void;
  autoResetDelaySeconds?: number;
}

const BG_WORDS = [
  'COURAGE',
  'BOLD',
  'GRIT',
  'HOPE',
  'BELIEVE',
  'RISE',
  'SPIRIT',
  'PASSION',
  'ENERGY',
  'DRIVE',
  'FOCUS',
  'UNITY',
  'CHAMPION',
  'UNSTOPPABLE',
  'TEAM WORK',
  'BRAVE',
];

function drawExtrudedWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number
): number {
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(1, 0, -0.1, 1, 0, 0);
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.font = `400 ${size}px "Lilita One", "Anton", sans-serif`;

  const lw = Math.max(3, size * 0.1);
  const depth = Math.max(4, size * 0.11);
  const step = Math.max(1, depth / 18);

  ctx.shadowColor = 'rgba(228,0,15,0.85)';
  ctx.shadowBlur = size * 0.3;
  ctx.lineWidth = lw;
  ctx.strokeStyle = '#e4000f';
  ctx.strokeText(text, 0, 0);
  ctx.shadowBlur = 0;

  for (let u = depth; u > 0; u -= step) {
    const d = u / depth;
    const shade = `rgb(${Math.round(70 + 90 * (1 - d))},${Math.round(6 + 8 * (1 - d))},${Math.round(4 + 6 * (1 - d))})`;
    ctx.fillStyle = shade;
    ctx.strokeStyle = shade;
    ctx.lineWidth = lw;
    ctx.strokeText(text, u * 0.45, u * 0.6);
    ctx.fillText(text, u * 0.45, u * 0.6);
  }

  const strokeGrad = ctx.createLinearGradient(0, -size * 0.8, 0, size * 0.05);
  strokeGrad.addColorStop(0, '#ff1a1a');
  strokeGrad.addColorStop(1, '#d0000c');
  ctx.strokeStyle = strokeGrad;
  ctx.lineWidth = lw;
  ctx.strokeText(text, 0, 0);

  const fillGrad = ctx.createLinearGradient(0, -size * 0.78, 0, size * 0.02);
  fillGrad.addColorStop(0, '#ffffff');
  fillGrad.addColorStop(0.7, '#ffffff');
  fillGrad.addColorStop(1, '#e6e1e1');
  ctx.fillStyle = fillGrad;
  ctx.fillText(text, 0, 0);
  ctx.restore();

  ctx.font = `400 ${size}px "Lilita One", "Anton", sans-serif`;
  return ctx.measureText(text).width;
}

function drawNamePlaque(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  ctx.font = `700 ${size}px "Barlow Condensed", sans-serif`;
  const textW = ctx.measureText(name).width;
  const barW = size * 0.6;
  const pad = size * 0.55;
  const totalW = textW + barW * 2 + pad * 4;
  const totalH = size * 1.25;

  ctx.translate(x - totalW / 2, y);
  ctx.transform(1, 0, -0.3, 1, 0, 0);

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(size * 0.2, size * 0.25, totalW, totalH);

  const grad = ctx.createLinearGradient(0, 0, totalW, 0);
  grad.addColorStop(0, '#bf000a');
  grad.addColorStop(1, '#f5170f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, totalW, totalH);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(pad, totalH / 2 - size * 0.05, barW, size * 0.1);
  ctx.fillRect(totalW - pad - barW, totalH / 2 - size * 0.05, barW, size * 0.1);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(name, totalW / 2, totalH / 2 + size * 0.36);
  ctx.restore();
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  contribution,
  onReset,
  autoResetDelaySeconds = 60,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(autoResetDelaySeconds);
  const copy = experienceCopy.success;
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wallCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const wordText = (contribution?.word_text || 'FEARLESS').toUpperCase();
  const visitorName = (contribution?.visitor_name || 'GUEST').toUpperCase();

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onReset();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onReset, autoResetDelaySeconds]);

  // Custom HTML5 Confetti matching words-of-a-century-v4-preview.html
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['#e4000f', '#ff4a2e', '#efeceb', '#ffffff', '#a3000a'];
    const particles = Array.from({ length: 140 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: -20 - Math.random() * canvas.height * 0.3,
      vx: (Math.random() - 0.5) * 3 * dpr,
      vy: (2 + Math.random() * 4) * dpr,
      w: (4 + Math.random() * 6) * dpr,
      h: (8 + Math.random() * 10) * dpr,
      a: Math.random() * 6,
      va: (Math.random() - 0.5) * 0.25,
      c: palette[Math.floor(Math.random() * palette.length)],
    }));

    let rafId = 0;
    const timeoutId = setTimeout(() => {
      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = 0;
        for (const p of particles) {
          p.vy += 0.06 * dpr;
          p.x += p.vx + Math.sin(p.a) * 0.8;
          p.y += p.vy;
          p.a += p.va;
          if (p.y < canvas.height + 40) {
            active++;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.a);
            ctx.fillStyle = p.c;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.a * 1.7)));
            ctx.restore();
          }
        }
        if (active > 0) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, 350);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Animated Mini TV Century Wall Canvas (pa in words-of-a-century-v4-preview.html)
  useEffect(() => {
    const canvas = wallCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0;
    let H = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width * dpr);
      H = Math.max(1, rect.height * dpr);
      canvas.width = W;
      canvas.height = H;
    };
    resize();
    window.addEventListener('resize', resize);

    const bgImg = new Image();
    bgImg.src = '/assets/backgrounds/wall-bg.png';

    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    const items = Array.from({ length: 16 }, (_, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      return {
        word: BG_WORDS[(idx * 5 + 3) % BG_WORDS.length],
        x: (col + 0.5) / 4 + rand(-0.05, 0.05) + (row % 2) * 0.08,
        y: 0.15 + row * 0.24 + rand(-0.03, 0.03),
        z: rand(0.45, 1),
        vx: (row % 2 ? -1 : 1) * rand(0.008, 0.014),
      };
    });

    const arrivalStart = performance.now();
    let lastTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (lastTime || now)) / 1000);
      lastTime = now;

      ctx.fillStyle = '#050001';
      ctx.fillRect(0, 0, W, H);
      if (bgImg.complete && bgImg.naturalWidth) {
        ctx.drawImage(bgImg, 0, 0, W, H);
      }

      for (const item of items) {
        item.x += item.vx * dt;
        if (item.x < -0.15) item.x = 1.15;
        if (item.x > 1.15) item.x = -0.15;

        ctx.save();
        ctx.globalAlpha = (0.2 + 0.45 * item.z) * 0.4;
        ctx.translate(item.x * W, item.y * H);
        ctx.textAlign = 'center';
        ctx.font = `400 ${H * 0.075 * (0.7 + 0.5 * item.z)}px "Lilita One", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(item.word, 0, 0);
        ctx.restore();
      }

      const elapsed = Math.max(0, (now - arrivalStart) / 1000);

      // Rising arrival light streaks
      if (elapsed < 1.2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 26; j++) {
          const sx = W * (0.5 + (((j * 37) % 26) / 26 - 0.5) * 0.9);
          const sh = H * (0.25 + 0.35 * (((j * 13) % 7) / 7));
          const sy = H * (-0.3 + (1.6 * elapsed) / 1.2) - (((j * 29) % 11) / 11) * H * 0.4;
          const sg = ctx.createLinearGradient(0, sy - sh, 0, sy);
          sg.addColorStop(0, 'rgba(255,120,90,0)');
          sg.addColorStop(1, `rgba(255,200,180,${0.7 * (1 - elapsed / 1.2)})`);
          ctx.fillStyle = sg;
          ctx.fillRect(sx, sy - sh, 2 * dpr, sh);
        }
        ctx.restore();
      }

      // Spring overshoot entrance for user's word
      const T = Math.min(1, elapsed / 0.9);
      const D = 1 + 2.2 * Math.pow(T - 1, 3) + 1.2 * Math.pow(T - 1, 2);
      const posY = -0.35 + (0.52 + 0.35) * D;

      const rad = ctx.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, H * 0.55 * T);
      rad.addColorStop(0, 'rgba(7,1,2,0.85)');
      rad.addColorStop(1, 'rgba(7,1,2,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);

      ctx.font = '400 100px "Lilita One", sans-serif';
      const maxFit = (W * 0.7) / (ctx.measureText(wordText).width / 100);
      const fontSize = Math.min(H * 0.26, maxFit) * (1 + 0.02 * Math.sin(elapsed * 2));
      const cx = W * 0.5;
      const cy = H * posY;

      ctx.save();
      ctx.globalAlpha = Math.min(1, elapsed * 3);
      const wordW = drawExtrudedWord(ctx, wordText, cx, cy, fontSize);

      if (elapsed > 0.8) {
        const bh = fontSize * 0.2;
        const bw = bh * 3.1;
        const bx = cx - wordW / 2 + fontSize * 0.05;
        const by = cy - fontSize * 1.02 - bh;
        ctx.fillStyle = '#e4000f';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${bh * 0.72}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('NEW', bx + bw / 2, by + bh * 0.78);
      }

      drawNamePlaque(ctx, visitorName, cx + wordW * 0.22, cy + fontSize * 0.24, fontSize * 0.27);
      ctx.restore();
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [wordText, visitorName]);

  const progressRatio = Math.max(0, Math.min(1, secondsLeft / autoResetDelaySeconds));

  return (
    <div className="relative w-full h-full flex flex-col justify-between px-5 sm:px-[43px] pt-5 sm:pt-[35px] pb-6 sm:pb-8 select-none overflow-y-auto overflow-x-hidden max-w-[1180px] mx-auto">
      {/* Confetti Canvas Overlay */}
      <canvas
        ref={confettiCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-30"
      />

      {/* 1. TOP HEADER */}
      <KioskHeader className="z-10 flex-shrink-0" />

      {/* 2. MAIN 2-COLUMN CONTENT (Responsive on Mobile & Tablet) */}
      <div className="my-auto w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.05fr)] gap-6 lg:gap-10 items-center z-10 py-3 sm:py-5">
        {/* LEFT COLUMN */}
        <div className="flex flex-col items-start text-left gap-[16px] sm:gap-[20px]">
          <h2 className="font-display text-[28px] sm:text-[38px] lg:text-[41.3px] leading-[1.12] tracking-[0.4px] uppercase flex flex-col items-start">
            <span className="coke-headline-gradient">Your word is now</span>
            <span className="coke-headline-gradient">shining on the</span>
            <span className="coke-headline-gradient">Century Wall.</span>
          </h2>

          {/* QR Code Points Claim Box (words-of-a-century-v6) */}
          <div className="claim w-full">
            <span className="qrb">
              <img
                src="/images/qr-claim-points.png"
                alt="Scan QR code to claim points"
                className="w-full h-full object-contain block"
              />
            </span>
            <span className="ct">
              <small>Claim your points</small>
              <b>Scan to claim points</b>
              <em>
                Open the <strong>Sales Rally app</strong> and scan this QR before the timer ends.
              </em>
            </span>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="coke-btn-figma w-full sm:w-[332px] h-[54px] sm:h-[64px] flex items-center justify-center font-display text-[19px] sm:text-[21px] tracking-[1px] uppercase text-white cursor-pointer"
          >
            {copy.finishNowCta}
          </button>

          <div className="flex flex-col gap-[8px] sm:gap-[10px] w-full sm:w-[332px]">
            <p className="font-label font-semibold text-[13px] sm:text-[15.8px] tracking-[2px] sm:tracking-[2.5px] uppercase text-[#A59B9C]">
              {copy.resetCountdownPrefix} {secondsLeft} second{secondsLeft === 1 ? '' : 's'}
            </p>
            <div className="w-full h-[4px] bg-[rgba(239,236,235,0.16)] overflow-hidden">
              <div
                className="h-full bg-[#E4000F] origin-left transition-transform duration-1000 ease-linear"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Animated Mini TV Canvas (Responsive) */}
        <div className="flex flex-col items-center justify-center w-full">
          <div className="w-full max-w-[620px] aspect-[16/9.5] bg-[#050001] border-[6px] sm:border-[10px] lg:border-[12px] border-[#121214] rounded-[8px] sm:rounded-[10px] relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.85)]">
            <canvas ref={wallCanvasRef} className="w-full h-full block" />
            <div className="absolute top-2.5 sm:top-3 left-3 sm:left-4 flex items-center gap-2 pointer-events-none">
              <span className="size-[8px] rounded-full bg-[#E4000F] animate-pulse" />
              <span className="font-label font-bold text-[10px] sm:text-[12px] tracking-[2.5px] sm:tracking-[3px] uppercase text-[#EFECEB]">
                LIVE · CENTURY WALL
              </span>
            </div>
          </div>

          {/* TV Stand Neck & Base */}
          <div className="w-[44px] sm:w-[64px] h-[14px] sm:h-[22px] bg-gradient-to-b from-[#2C2C31] to-[#151517]" />
          <div className="w-[140px] sm:w-[214px] h-[6px] sm:h-[9px] rounded-[5px] bg-gradient-to-b from-[#3A3A40] to-[#18181B]" />
        </div>
      </div>

      <div className="h-2 flex-shrink-0" />
    </div>
  );
};
