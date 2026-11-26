import React from 'react';

interface KioskBackButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export const KioskBackButton: React.FC<KioskBackButtonProps> = ({
  onClick,
  disabled = false,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Back"
      className={`size-[56px] sm:size-[66px] rounded-full bg-[rgba(11,2,4,0.55)] border border-[rgba(239,236,235,0.16)] flex items-center justify-center hover:bg-[rgba(239,236,235,0.1)] active:scale-95 transition-all disabled:opacity-40 ${className}`}
    >
      <img
        src="/assets/icons/icon-back.svg"
        alt="Back"
        className="size-[24px] sm:size-[27px] object-contain pointer-events-none"
      />
    </button>
  );
};

interface StepIndicatorProps {
  stepNumber: 1 | 2 | 3;
  totalSteps?: number;
  className?: string;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  stepNumber,
  totalSteps = 3,
  className = '',
}) => {
  return (
    <div
      className={`flex items-start gap-[6px] font-label text-[16.6px] tracking-[3.6px] uppercase whitespace-nowrap leading-none ${className}`}
    >
      <span className="font-bold text-[#EFECEB]">STEP {stepNumber}</span>
      <span className="font-semibold text-[#A59B9C]">/ {totalSteps}</span>
    </div>
  );
};
