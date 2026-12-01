import React from 'react';

interface KioskHeaderProps {
  className?: string;
}

export const KioskHeader: React.FC<KioskHeaderProps> = ({ className = '' }) => {
  return (
    <header className={`w-full flex items-center justify-between gap-3 min-h-[42px] sm:min-h-[64px] ${className}`}>
      <img
        src="/assets/logos/ccep-logo.png"
        alt="Coca-Cola Europacific Partners"
        className="h-[40px] sm:h-[64px] w-auto object-contain select-none pointer-events-none"
      />
      <div className="flex items-center gap-2.5 sm:gap-3.5 select-none pointer-events-none">
        <img
          src="/assets/logos/sales-rally-2027.png"
          alt="Sales Rally 2027"
          className="h-[24px] sm:h-[38px] w-auto object-contain rounded-[2px]"
        />
        <img
          src="/assets/logos/sales-rally-100.png"
          alt="100 Years of Growth in Indonesia"
          className="h-[28px] sm:h-[44px] w-auto object-contain"
        />
      </div>
    </header>
  );
};
