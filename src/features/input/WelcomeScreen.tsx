import React from 'react';
import { KioskHeader } from '../../components/KioskHeader';
import { experienceCopy } from '../../config/experienceCopy';

interface WelcomeScreenProps {
  onStart: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const copy = experienceCopy.welcome;

  return (
    <div className="relative w-full h-full flex flex-col justify-between px-4 sm:px-6 md:px-8 lg:px-[43px] pt-2 sm:pt-3 md:pt-4 lg:pt-[24px] pb-3 sm:pb-4 md:pb-5 lg:pb-[28px] select-none overflow-hidden max-w-[1240px] mx-auto">
      {/* 1. TOP HEADER: CCEP Logo + Sales Rally 100 */}
      <KioskHeader className="z-10 flex-shrink-0" />

      {/* 2. MAIN 2-COLUMN HERO (Figma 382:1250 Home / v6 HTML) */}
      <div className="my-auto w-full grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] lg:grid-cols-[1.15fr_auto] gap-4 md:gap-6 lg:gap-12 items-center z-10 py-1 sm:py-2">
        {/* LEFT COLUMN: Hero Copy, CTA & Event Meta */}
        <div className="flex flex-col items-start text-left gap-[clamp(8px,1.6vh,22px)]">
          <h1 className="font-display text-[clamp(24px,3.2vw,48px)] leading-[1.08] tracking-[0.25px] uppercase flex flex-col items-start">
            <span className="coke-headline-gradient">Every Word</span>
            <span className="coke-headline-gradient">Creates a Brighter</span>
            <span className="text-[#E4000F]">Tomorrow.</span>
          </h1>

          <p className="font-sans font-medium text-[clamp(12px,1.15vw,18px)] leading-[1.38] text-[#EEE6E6] max-w-[540px]">
            {copy.supportingText}
          </p>

          {/* How it works card (words-of-a-century-v6) */}
          <div className="howto">
            <small>How it works</small>
            <ol>
              <li>
                <b>1</b>
                <span><strong>Add your name</strong> and pick the word that fuels your spirit</span>
              </li>
              <li>
                <b>2</b>
                <span><strong>Spin the trophy</strong> and send your word to the Century Wall</span>
              </li>
              <li>
                <b>3</b>
                <span><strong>Scan the QR</strong> in the Sales Rally microsite to get your points</span>
              </li>
            </ol>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="coke-btn-figma w-full sm:w-[230px] md:w-[253px] h-[clamp(44px,5.8vh,64px)] flex items-center justify-center gap-[10px] sm:gap-[14px] cursor-pointer"
          >
            <span className="font-display text-[clamp(16px,1.6vw,21px)] tracking-[1px] uppercase text-white">
              {copy.startCta}
            </span>
            <img
              src="/assets/icons/icon-arrow.svg"
              alt=""
              className="size-[18px] sm:size-[22px] md:size-[25px] object-contain pointer-events-none"
            />
          </button>

          {/* Event Meta */}
          <div className="flex items-center gap-[10px] sm:gap-[14px] font-label text-[clamp(11px,1.1vw,15px)] tracking-[2px] sm:tracking-[2.5px] uppercase text-[#D8CFCF]">
            <span>Hotel Mulia Senayan</span>
            <span className="size-[5px] sm:size-[7px] bg-[#E4000F] rotate-45 inline-block flex-shrink-0" />
            <span>2–3 Dec 2026</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Unstoppable 100 Bottle Cap Emblem */}
        <div className="relative flex items-center justify-center md:justify-end mt-1 md:mt-0">
          <div
            aria-hidden="true"
            className="absolute w-[min(30vw,44vh)] aspect-square rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(228, 0, 15, 0.35), rgba(228, 0, 15, 0) 65%)',
            }}
          />
          <img
            src="/assets/logos/unstoppable-100.png"
            alt="Unstoppable 100 #TerusMelesat"
            className="relative z-10 w-[clamp(180px,28vw,440px)] max-h-[clamp(180px,46vh,440px)] h-auto object-contain select-none pointer-events-none animate-float-cap drop-shadow-[0_20px_38px_rgba(0,0,0,0.6)]"
          />
        </div>
      </div>

      {/* Balanced bottom spacer */}
      <div className="h-1 sm:h-2 flex-shrink-0" />
    </div>
  );
};
