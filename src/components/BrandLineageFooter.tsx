import React from 'react';
import { FaceCardLogo } from './BrandLogo';
import { Sparkles, Building2, Globe, Shield, Heart } from 'lucide-react';

export const BrandLineageFooter: React.FC = () => {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-900 py-8 px-4 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
        <div className="flex items-center gap-3">
          <FaceCardLogo size={32} variant="compact" />
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold text-amber-400 tracking-wider">FaceCard</span>
            <span className="text-[10px] text-slate-400">محصولی از آفرینا • عضو اکوسیستم آفرینش</span>
          </div>
        </div>

        {/* Brand Hierarchy Lineage */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
          <span className="text-amber-300 font-bold">ABLE CITY</span>
          <span className="text-slate-600">|</span>
          <span className="text-amber-300 font-bold">AFRINA</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">Ecosystem of Creation</span>
          <span className="text-slate-600">|</span>
          <span className="text-amber-400 font-bold">TAVANA CITY</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-200 font-bold">FB New Meta</span>
        </div>

        <div className="text-[10px] text-slate-500 font-mono">
          © 2026 FaceCard Platform. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};
