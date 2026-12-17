import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const iconSize = size === 'lg' ? 36 : size === 'sm' ? 24 : 28;
  const textClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900'
      : size === 'sm'
        ? 'text-base font-bold tracking-tight text-slate-900'
        : 'text-lg font-bold tracking-tight text-slate-900';

  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="6" y="4" width="28" height="32" rx="3" stroke="#0F172A" strokeWidth="2.5" />
        <line x1="20" y1="4" x2="20" y2="36" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 2" />
        <rect x="11" y="12" width="18" height="16" rx="2" fill="#1D4ED8" />
        <path d="M20 15.5L16.5 19.5H23.5L20 15.5Z" fill="#FFFFFF" />
        <path d="M20 24.5L23.5 20.5H16.5L20 24.5Z" fill="#93C5FD" />
      </svg>
      <span className={`font-display ${textClass}`}>Elevadores México</span>
    </div>
  );
};
