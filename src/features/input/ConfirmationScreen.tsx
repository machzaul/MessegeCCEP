import React, { useState } from 'react';
import { Word } from '../../types';
import { KioskBackButton, StepIndicator } from '../../components/KioskBackAndStep';
import { AlertCircle } from 'lucide-react';
import { experienceCopy } from '../../config/experienceCopy';
import { InteractiveWordStage3D, TrophyViewMode } from './InteractiveWordStage3D';

interface ConfirmationScreenProps {
  visitorName: string;
  selectedWord: Word;
  onConfirm: () => void;
  onBack: () => void;
  isSubmitting: boolean;
  isLaunching: boolean;
  onExitComplete: () => void;
  error: string | null;
}

export const ConfirmationScreen: React.FC<ConfirmationScreenProps> = ({
  visitorName,
  selectedWord,
  onConfirm,
  onBack,
  isSubmitting,
  isLaunching,
  onExitComplete,
  error,
}) => {
  const [viewMode, setViewMode] = useState<TrophyViewMode>('auto');
  const [beamActive, setBeamActive] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const copy = experienceCopy.review;
  const isBusy = isSubmitting || isLaunching;

  const viewerTools: Array<{ id: TrophyViewMode; label: string; icon: string }> = [
    { id: 'auto', label: 'AUTO', icon: '/assets/icons/icon-spin.svg' },
    { id: 'front', label: 'FRONT', icon: '/assets/icons/icon-front.svg' },
    { id: 'flip', label: 'FLIP', icon: '/assets/icons/icon-flip.svg' },
  ];

  return (
    <div className="relative w-full h-full flex flex-col lg:block select-none overflow-y-auto lg:overflow-hidden">
      {/* Upward Full-Screen CSS Light Beam Flash (at W > 1.95s in v4 preview) */}
      <div className={beamActive ? 'beam go' : 'beam'} aria-hidden="true" />

      {/* Full-Screen 3D Trophy Stage */}
      <div className="relative flex-1 lg:absolute lg:inset-0 min-h-[300px] sm:min-h-[380px] lg:h-full z-0">
        <InteractiveWordStage3D
          wordText={selectedWord.text}
          visitorName={visitorName}
          viewMode={viewMode}
          isLaunching={isLaunching}
          onExitComplete={onExitComplete}
          onBeamFlash={() => setBeamActive(true)}
          onUserInteract={() => setHasDragged(true)}
        />
      </div>

      {/* Left Control Panel (.panel in v4 preview: slides left & fades out when launching) */}
      <aside
        className={`relative lg:absolute lg:top-0 lg:bottom-0 lg:left-0 z-20 w-full lg:w-[40%] lg:max-w-[540px] flex flex-col justify-between px-4 sm:px-[43px] pt-4 sm:pt-[25px] pb-6 sm:pb-[32px] lg:h-full pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] bg-gradient-to-b from-[#050001] via-[rgba(5,0,1,0.92)] to-[rgba(5,0,1,0.8)] lg:bg-none ${
          isLaunching ? 'opacity-0 -translate-x-12' : 'opacity-100 translate-x-0'
        }`}
        style={{
          background:
            typeof window !== 'undefined' && window.innerWidth >= 1024
              ? 'linear-gradient(90deg, rgba(5,0,1,0.94) 62%, rgba(5,0,1,0))'
              : undefined,
        }}
      >
        {/* 1. TOP BAR: Back + STEP 3 / 3 */}
        <div
          className={`flex items-center gap-4 sm:gap-[37px] ${
            isLaunching ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <KioskBackButton onClick={onBack} disabled={isBusy} />
          <StepIndicator stepNumber={3} />
        </div>

        {/* 2. CONFIRM COPY & VIEWER TOOLS */}
        <div
          className={`my-auto flex flex-col gap-[12px] sm:gap-[20px] py-3 sm:py-4 ${
            isLaunching ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <span className="font-label font-bold text-[13px] sm:text-[16.6px] tracking-[3px] sm:tracking-[4.65px] text-[#FF2B36] uppercase">
            {copy.headline}
          </span>

          <h2 className="font-display text-[32px] sm:text-[46px] lg:text-[56.6px] leading-[1.08] tracking-[0.57px] uppercase coke-headline-gradient break-words">
            {selectedWord.text}
          </h2>

          <div className="flex items-center gap-[8px] sm:gap-[10px] font-label font-bold text-[15px] sm:text-[19.1px] tracking-[3px] sm:tracking-[4.6px] uppercase">
            <span className="text-[#A59B9C]">PLAQUE</span>
            <span className="text-[#EFECEB]">{visitorName}</span>
          </div>

          <p className="font-sans font-medium text-[14px] sm:text-[19.1px] leading-[1.49] text-[#EFECEB] max-w-[396px]">
            {copy.supportingText}
          </p>

          {/* Viewer Tools: AUTO / FRONT / FLIP */}
          <div className="flex items-start gap-[14px] sm:gap-[20px] pt-1">
            {viewerTools.map((tool) => {
              const isActive = viewMode === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setViewMode(tool.id)}
                  disabled={isBusy}
                  className="flex flex-col items-center gap-[8px] sm:gap-[10px] w-[64px] sm:w-[80px] group"
                >
                  <span
                    className={`size-[52px] sm:size-[68px] rounded-full border flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-[#E4000F] border-[#FF9C90] shadow-[0_0_11px_rgba(227,0,15,0.5)]'
                        : 'bg-[rgba(11,2,4,0.55)] border-[rgba(239,236,235,0.16)] group-hover:border-[rgba(239,236,235,0.4)]'
                    }`}
                  >
                    <img
                      src={tool.icon}
                      alt=""
                      className="size-[20px] sm:size-[27px] object-contain pointer-events-none"
                    />
                  </span>
                  <span
                    className={`font-label font-semibold text-[13px] sm:text-[16px] tracking-[2px] sm:tracking-[2.5px] uppercase ${
                      isActive ? 'text-[#EFECEB]' : 'text-[#A59B9C]'
                    }`}
                  >
                    {tool.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. ACTIONS: SEND TO WALL + CHANGE WORD */}
        <div
          className={`flex flex-col gap-[12px] sm:gap-[14px] w-full max-w-[396px] ${
            isLaunching ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {error && (
            <div className="flex items-center gap-2 text-rose-300 text-xs sm:text-sm font-medium bg-rose-950/80 border border-rose-500/40 px-4 py-2.5 rounded-[2px]">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className={`coke-btn-figma w-full h-[60px] sm:h-[66px] flex items-center justify-center gap-[14px] cursor-pointer ${
              isBusy ? 'opacity-85 cursor-wait' : ''
            }`}
          >
            <span className="font-display text-[19px] sm:text-[21px] tracking-[1px] uppercase text-white">
              {isBusy ? copy.confirmingCta : copy.confirmCta}
            </span>
            <img
              src="/assets/icons/icon-up.svg"
              alt=""
              className="size-[22px] sm:size-[25px] object-contain pointer-events-none"
            />
          </button>

          <button
            type="button"
            onClick={onBack}
            disabled={isBusy}
            className="coke-btn-ghost-figma w-full h-[58px] sm:h-[66px] flex items-center justify-center font-display text-[19px] sm:text-[21px] tracking-[1px] uppercase disabled:opacity-35 cursor-pointer"
          >
            {copy.editCta}
          </button>
        </div>
      </aside>

      {/* Bottom-Right Swipe Hint (.drag in v4 preview: fades out on drag or launch) */}
      <div
        className={`hidden lg:flex items-center justify-center gap-[12px] absolute bottom-[26px] left-[min(40%,540px)] right-0 z-20 pointer-events-none transition-opacity duration-500 ${
          hasDragged || isLaunching ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src="/assets/icons/icon-swipe.svg"
          alt=""
          className="w-[34px] h-[20px] object-contain"
        />
        <span className="font-label font-semibold text-[17.5px] tracking-[3.8px] uppercase text-[#D8CFCF]">
          {copy.spatialPreviewLabel}
        </span>
      </div>

      {/* Sending Label (.sending in v4 preview: fades in at bottom center when launching) */}
      <div
        className={`absolute inset-x-0 bottom-[38px] z-30 text-center font-label font-bold text-[17.5px] tracking-[5.5px] uppercase text-[#EFECEB] pointer-events-none transition-opacity duration-400 ${
          isLaunching ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Sending to the Century Wall…
      </div>
    </div>
  );
};
