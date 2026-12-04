import React from 'react';

export interface LogoProps {
  className?: string;
  size?: number;
  variant?: 'full' | 'compact' | 'monochrome';
}

export const FaceCardLogo: React.FC<LogoProps> = ({ className = '', size = 36, variant = 'full' }) => {
  if (variant === 'compact') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="fc_gold" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="0.5" stopColor="#D97706" />
            <stop offset="1" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="fc_dark" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1E293B" />
            <stop offset="1" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#fc_dark)" stroke="#D97706" strokeWidth="1.5" />
        <path
          d="M20 20H34C40 20 44 23 44 27C44 31 40 34 34 34H28V44H20V20ZM28 27V27.5H33.5C36 27.5 37 26.5 37 25.5C37 24.5 36 23.5 33.5 23.5H28V27Z"
          fill="url(#fc_gold)"
        />
        <path
          d="M34 32L44 44"
          stroke="url(#fc_gold)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className="relative flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md"
        >
          <defs>
            <linearGradient id="fc_gold_full" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FCD34D" />
              <stop offset="0.5" stopColor="#D97706" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="fc_bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0F172A" />
              <stop offset="1" stopColor="#020617" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="16" fill="url(#fc_bg)" stroke="url(#fc_gold_full)" strokeWidth="1.5" />
          {/* FC Monogram & Subtle Facial Silhouette */}
          <path
            d="M18 18H32C38 18 42 21 42 25C42 29 38 32 32 32H26V46H18V18ZM26 25V25.5H31.5C34 25.5 35 24.5 35 23.5C35 22.5 34 21.5 31.5 21.5H26V25Z"
            fill="url(#fc_gold_full)"
          />
          <path
            d="M32 30L44 46"
            stroke="url(#fc_gold_full)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="45" cy="22" r="3" fill="#FCD34D" opacity="0.8" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-lg text-white tracking-tight font-sans">FaceCard</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
            Luxury v2.0
          </span>
        </div>
        <span className="text-[10px] text-slate-400 tracking-wider">
          An AFRINA Product • ABLE CITY
        </span>
      </div>
    </div>
  );
};
