import React, { useState, useEffect } from 'react';
import { VirtualKeyboard } from '../../components/VirtualKeyboard';
import { KioskBackButton, StepIndicator } from '../../components/KioskBackAndStep';
import { AlertCircle } from 'lucide-react';
import { experienceCopy } from '../../config/experienceCopy';

interface NameEntryScreenProps {
  initialName: string;
  onContinue: (name: string) => void;
  onBack: () => void;
  maxNameLength?: number;
}

export const NameEntryScreen: React.FC<NameEntryScreenProps> = ({
  initialName,
  onContinue,
  onBack,
  maxNameLength = 16,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const copy = experienceCopy.nameEntry;

  const handleProceed = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(copy.errorRequired);
      return;
    }
    if (trimmed.length > maxNameLength) {
      setError(copy.errorTooLong);
      return;
    }
    onContinue(trimmed);
  };

  // Allow physical keyboard typing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        setName((prev) => prev.slice(0, -1));
        setError(null);
      } else if (e.key === 'Enter') {
        handleProceed();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (name.length < maxNameLength) {
          setName((prev) => (prev + e.key.toUpperCase()).slice(0, maxNameLength));
          setError(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [name, maxNameLength]);

  const handleKeyPress = (char: string) => {
    if (name.length < maxNameLength) {
      setName((prev) => (prev + char).slice(0, maxNameLength));
      setError(null);
    }
  };

  const handleBackspace = () => {
    setName((prev) => prev.slice(0, -1));
    setError(null);
  };

  const handleClear = () => {
    setName('');
    setError(null);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between px-3 sm:px-[43px] pt-3 sm:pt-[25px] pb-3 sm:pb-[30px] select-none overflow-y-auto overflow-x-hidden max-w-[1180px] mx-auto">
      {/* 1. TOP BAR: Back Button + Centered STEP 1 / 3 */}
      <div className="relative w-full flex items-center justify-center min-h-[52px] sm:min-h-[66px] z-10 flex-shrink-0">
        <div className="absolute left-0 top-0">
          <KioskBackButton onClick={onBack} />
        </div>
        <StepIndicator stepNumber={1} />
      </div>

      {/* 2. TITLE ROW + NAME FIELD + RED KEYBOARD */}
      <div className="my-auto flex flex-col items-stretch w-full max-w-[1094px] mx-auto z-10 gap-3 sm:gap-5">
        {/* Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-6">
          <div className="flex flex-col gap-[2px] uppercase">
            <span className="font-label font-bold text-[13px] sm:text-[16.6px] tracking-[3px] sm:tracking-[4.65px] text-[#FF2B36]">
              Words of a Century
            </span>
            <h2 className="font-display text-[26px] sm:text-[36px] md:text-[44px] leading-[1.07] tracking-[0.44px] coke-headline-gradient">
              {copy.headline}
            </h2>
          </div>

          <p className="font-sans font-medium text-[13px] sm:text-[16px] md:text-[17.5px] leading-[1.45] text-[#A59B9C] sm:text-right max-w-[349px]">
            {copy.supportingText}
          </p>
        </div>

        {/* Name Field */}
        <div className="w-full">
          <div className="w-full h-[60px] sm:h-[76px] md:h-[94px] px-[16px] sm:px-[29px] rounded-[2px] bg-[rgba(11,2,4,0.7)] border-2 border-[#E4000F] shadow-[0_0_12px_rgba(227,0,15,0.25)] flex items-center gap-[4px]">
            {name ? (
              <span className="font-display text-[24px] sm:text-[32px] md:text-[38px] tracking-[1.5px] sm:tracking-[1.9px] uppercase text-[#EFECEB] truncate">
                {name}
              </span>
            ) : (
              <span className="font-display text-[20px] sm:text-[28px] md:text-[38px] tracking-[1.5px] sm:tracking-[1.9px] uppercase text-[rgba(239,236,235,0.28)] truncate">
                {copy.placeholder}
              </span>
            )}
            <span className="w-[3px] h-[28px] sm:h-[38px] md:h-[50px] bg-[#E4000F] flex-shrink-0 animate-pulse" />
            <div className="flex-1" />
            <span className="font-label font-semibold text-[14px] sm:text-[16px] md:text-[18.3px] tracking-[1.5px] sm:tracking-[1.8px] text-[#A59B9C] flex-shrink-0">
              {name.length}/{maxNameLength}
            </span>
          </div>

          {error && (
            <div className="mt-2 flex items-center gap-2 text-[#FF2B36] text-xs sm:text-sm font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Red Touchscreen Virtual Keyboard with Integrated NEXT */}
        <VirtualKeyboard
          onKeyPress={handleKeyPress}
          onBackspace={handleBackspace}
          onClear={handleClear}
          onSubmit={handleProceed}
          canSubmit={Boolean(name.trim())}
        />
      </div>
    </div>
  );
};
