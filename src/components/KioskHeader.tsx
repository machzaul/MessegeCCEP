import React from 'react';

interface KioskHeaderProps {
  className?: string;
}

export const KioskHeader: React.FC<KioskHeaderProps> = ({ className = '' }) => {
  return (
    <header className={`w-full flex items-center justify-between gap-3 h-[36px] sm:h-[46px] ${className}`}>
      <img
        src="/assets/logos/ccep-logo.png"
        alt="Coca-Cola Europacific Partners Indonesia"
        className="h-[28px] sm:h-[46px] w-auto object-contain select-none pointer-events-none"
      />
      <img
        src="/assets/logos/sales-rally-100.png"
        alt="Sales Rally 2027 - 100 Years of Growth in Indonesia"
        className="h-[28px] sm:h-[46px] w-auto object-contain select-none pointer-events-none"
      />
    </header>
  );
};
