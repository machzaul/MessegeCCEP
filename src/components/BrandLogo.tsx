import React from 'react';

interface BrandLogoProps {
  className?: string;
  variant?: 'white' | 'red';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-36 h-auto',
  variant = 'white',
}) => {
  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/coca-cola-logo.svg"
        alt="Coca-Cola"
        className="w-full h-auto object-contain select-none"
      />
    </div>
  );
};
