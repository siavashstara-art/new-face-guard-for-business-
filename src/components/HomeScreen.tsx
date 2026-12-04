import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FaceCardLogo } from './BrandLogo';
import {
  Sparkles,
  Building2,
  Users,
  Calendar,
  Shield,
  ArrowRight,
  Scissors,
  Crown,
  Wand2,
  Store,
  Compass,
  Star,
  CheckCircle2,
  Briefcase,
  Layers,
} from 'lucide-react';

export type IndustryType = 'MENS_BARBERSHOP' | 'WOMENS_SALON' | 'BEAUTY_CLINIC' | 'BRIDAL_BOUTIQUE' | 'SPA_WELLNESS';

export interface IndustryProfile {
  id: IndustryType;
  nameFa: string;
  nameEn: string;
  descriptionFa: string;
  accentColor: string;
  coverImage: string;
  defaultServices: string[];
}

export const INDUSTRIES: IndustryProfile[] = [
  {
    id: 'MENS_BARBERSHOP',
    nameFa: 'پیرایشگاه مردانه مدرن',
    nameEn: "Men's Barbershop",
    descriptionFa: 'فید تخصصی، اصلاح کلاسیک، ریش و پروتز مو',
    accentColor: 'from-amber-600 to-yellow-600',
    coverImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
    defaultServices: ['کوپ مدرن', 'فید و سایه', 'آنکادر ریش', 'پکیج داماد'],
  },
  {
    id: 'WOMENS_SALON',
    nameFa: 'سالن زیبایی و آرایشگاه زنانه',
    nameEn: "Women's Beauty Salon",
    descriptionFa: 'رنگ، مش، بالیاژ، میکاپ تخصصی عروس و لاین ناخن',
    accentColor: 'from-rose-600 to-pink-600',
    coverImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    defaultServices: ['بالیاژ فرانسوی', 'میکاپ VIP عروس', 'کراتین و احیا', 'کاشت ناخن'],
  },
  {
    id: 'BEAUTY_CLINIC',
    nameFa: 'کلینیک تخصصی پوست و زیبایی',
    nameEn: 'Beauty & Skincare Clinic',
    descriptionFa: 'فیشیال تخصصی، لیزر، جوانسازی و تزریقات زیبایی',
    accentColor: 'from-cyan-600 to-blue-600',
    coverImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    defaultServices: ['فیشیال تخصصی', 'میکرودرم ابریژن', 'لیزر موهای زائد', 'آبرسانی عمقی'],
  },
  {
    id: 'BRIDAL_BOUTIQUE',
    nameFa: 'مزون لباس عروس و تشریفات',
    nameEn: 'Bridal & Groom Fashion',
    descriptionFa: 'پرو لباس عروس، تاکسیدو داماد، تاج و اکسسوری',
    accentColor: 'from-purple-600 to-indigo-600',
    coverImage: 'https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=800&q=80',
    defaultServices: ['پرو لباس عروس', 'دوخت سفارشی', 'کرایه تاکسیدو', 'مشاوره استایل'],
  },
];

export const HomeScreen: React.FC<{
  onSelectIndustry: (ind: IndustryType) => void;
  onNavigateTab: (tab: string) => void;
}> = ({ onSelectIndustry, onNavigateTab }) => {
  const [selectedInd, setSelectedInd] = useState<IndustryType>('WOMENS_SALON');

  return (
    <div className="space-y-12 py-4">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>محصولی از آفرینا • ایبل سیتی | توانا سیتی | FB New Meta</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
            پلتفرم هوشمند مدیریت و دایرکتوری{' '}
            <span className="bg-gradient-to-r from-amber-300 via-amber-500 to-yellow-600 bg-clip-text text-transparent">
              مشاغل لوکس و زیبایی
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            فیس‌کارت (FaceCard)، راهکار جامع مدیریت سالن‌ها، کلینیک‌ها و مزون‌ها با قابلیت بازگشت هوشمند مشتریان، پرو مجازی و دایرکتوری پیشرفته تهران.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigateTab('dashboard')}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-950/40 transition flex items-center gap-2 group"
            >
              <span>ورود به پنل مدیریت کسب‌وکار</span>
              <ArrowRight className="w-4 h-4 group-hover:-translate-x-1 transition" />
            </button>

            <button
              onClick={() => onNavigateTab('sales')}
              className="px-8 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 transition flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>دایرکتوری تهران و ویزیتور میدانی</span>
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Industry Selector Section */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">انتخاب صنعت و حوزه فعالیت</h2>
          <p className="text-xs text-slate-400">
            فیس‌کارت برای اصناف مختلف قابل شخصی‌سازی است. حوزه کاری خود را انتخاب نمایید:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INDUSTRIES.map((ind) => {
            const isSelected = selectedInd === ind.id;
            return (
              <div
                key={ind.id}
                onClick={() => {
                  setSelectedInd(ind.id);
                  onSelectIndustry(ind.id);
                }}
                className={`rounded-2xl overflow-hidden border cursor-pointer transition duration-300 flex flex-col justify-between group ${
                  isSelected
                    ? 'border-amber-500 ring-2 ring-amber-500/40 shadow-xl shadow-amber-950/30 bg-slate-900'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="relative aspect-video overflow-hidden bg-slate-950">
                  <img
                    src={ind.coverImage}
                    alt={ind.nameFa}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <span className="absolute top-2 right-2 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-950/80 backdrop-blur text-amber-300 border border-slate-700">
                    {ind.nameEn}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-bold text-sm text-white group-hover:text-amber-400 transition">{ind.nameFa}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{ind.descriptionFa}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">وضعیت: فعال</span>
                    <span className={`font-bold ${isSelected ? 'text-amber-400' : 'text-slate-400'}`}>
                      {isSelected ? 'انتخاب شده ✓' : 'انتخاب صنعت'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Value Proposition Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
            01
          </div>
          <h3 className="font-bold text-base text-white">هوش بازگشت مشتری (Return Intelligence)</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            محاسبه خودکار دوره بازگشت مراجعین و ارسال پیامک/واتساپ یادآوری جهت به حداکثر رساندن وفاداری و تکرار بازدید.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold">
            02
          </div>
          <h3 className="font-bold text-base text-white">پرو مجازی و فناوری Perfect</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            شبیه‌ساز هوشمند لباس عروس/داماد و آنالیزور پوست و فرمول رنگ مو به صورت کاملاً حرفه‌ای و ایزوله.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
            03
          </div>
          <h3 className="font-bold text-base text-white">کمیسیون روزانه و تسویه پرسنل</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            محاسبه دقیق پورسانت روزانه بر اساس قوانین اختصاصی هر پرسنل، ثبت پرداختی‌ها و صدور صورتحساب مالی.
          </p>
        </div>
      </div>
    </div>
  );
};
