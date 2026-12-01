import React from 'react';
import { Contribution } from '../../types';

interface WallFallback2DProps {
  contributions: Contribution[];
  isPaused: boolean;
}

export const WallFallback2D: React.FC<WallFallback2DProps> = ({ contributions, isPaused }) => {
  return (
    <div
      className="w-full h-full bg-[#050001] p-8 sm:p-12 overflow-y-auto flex flex-col justify-between select-none bg-cover bg-center"
      style={{ backgroundImage: "url('/assets/backgrounds/wall-bg.png')" }}
    >
      {/* Top Gallery Header */}
      <div className="flex items-center justify-between pb-6 border-b border-[rgba(239,236,235,0.16)]">
        <img
          src="/assets/logos/ccep-logo.png"
          alt="Coca-Cola Europacific Partners Indonesia"
          className="h-14 sm:h-16 w-auto object-contain"
        />

        <div className="flex items-center gap-4">
          {isPaused && (
            <span className="px-4 py-1.5 rounded-[2px] border border-[#E4000F] bg-[rgba(228,0,15,0.18)] text-[#EFECEB] font-label text-xs uppercase tracking-[3px]">
              PAUSED
            </span>
          )}
          <div className="bg-[rgba(10,0,2,0.7)] border border-[rgba(255,220,215,0.18)] rounded-[2px] px-4 py-2 flex items-center gap-3">
            <span className="font-display text-2xl text-[#F2EFEF]">
              {contributions.length.toLocaleString('en-US')}
            </span>
            <span className="font-label text-xs tracking-[3px] uppercase text-[#B3A8A9]">
              WORDS SHARED
            </span>
          </div>
          <img
            src="/assets/logos/sales-rally-2027.png"
            alt="Sales Rally 2027"
            className="h-9 sm:h-11 w-auto object-contain hidden sm:block rounded-[2px]"
          />
          <img
            src="/assets/logos/sales-rally-100.png"
            alt="100 Years of Growth in Indonesia"
            className="h-10 sm:h-12 w-auto object-contain hidden sm:block"
          />
        </div>
      </div>

      {/* Grid of Contributions */}
      <div className="flex-1 py-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 content-start">
        {contributions.map((c) => (
          <div
            key={c.id}
            className="flex flex-col items-end justify-center p-5 rounded-[2px] bg-[rgba(10,1,2,0.75)] border border-[rgba(239,236,235,0.16)] -skew-x-[6deg]"
          >
            <span className="font-plaque text-3xl sm:text-4xl uppercase coke-plaque-word">
              {c.word_text}
            </span>
            <span className="-mt-1 px-3 py-0.5 coke-plaque-nametag font-plaque text-sm text-white uppercase">
              {c.visitor_name}
            </span>
          </div>
        ))}

        {contributions.length === 0 && (
          <div className="col-span-full py-28 text-center text-[#A59B9C]">
            <p className="font-display text-2xl text-[#EFECEB] uppercase">Waiting for the first word</p>
            <p className="font-label text-sm tracking-[3px] uppercase mt-2">
              Share your word at the Words of a Century Tablet
            </p>
          </div>
        )}
      </div>

      {/* Minimal Footer */}
      <div className="text-center font-label text-xs tracking-[3px] uppercase text-[#B3A8A9] pt-6 border-t border-[rgba(239,236,235,0.1)]">
        CENTURY WALL &bull; COCA-COLA EUROPACIFIC PARTNERS INDONESIA
      </div>
    </div>
  );
};
