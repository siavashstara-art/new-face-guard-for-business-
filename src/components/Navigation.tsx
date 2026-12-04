import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Calendar,
  UserCheck,
  Scissors,
  RotateCcw,
  Crown,
  Wand2,
  Store,
  Code2,
  Smartphone,
  Monitor,
  Globe,
  Sparkles,
  Shield,
  HelpCircle,
  Building2,
  Calculator,
} from 'lucide-react';
import { UserRole } from '../types';

export const Navigation: React.FC<{ onOpenOnboarding: () => void }> = ({ onOpenOnboarding }) => {
  const {
    activeTab,
    setActiveTab,
    language,
    setLanguage,
    viewMode,
    setViewMode,
    activeRole,
    setActiveRole,
    reminders,
    appointments,
    t,
  } = useApp();

  const pendingRemindersCount = reminders.filter((r) => r.status === 'PENDING').length;
  const todayApptsCount = appointments.filter((a) => {
    const today = new Date();
    const apptDate = new Date(a.startTimeTimestamp);
    return (
      today.toDateString() === apptDate.toDateString() &&
      a.status !== 'CANCELLED' &&
      a.status !== 'COMPLETED'
    );
  }).length;

  const navItems = [
    {
      id: 'dashboard',
      label: t('dashboard'),
      icon: LayoutDashboard,
      badge: todayApptsCount > 0 ? todayApptsCount : undefined,
    },
    {
      id: 'customers',
      label: t('customers'),
      icon: Users,
    },
    {
      id: 'appointments',
      label: t('appointments'),
      icon: Calendar,
      badge: todayApptsCount > 0 ? todayApptsCount : undefined,
    },
    {
      id: 'staff',
      label: t('staff'),
      icon: UserCheck,
    },
    {
      id: 'returns',
      label: t('returns'),
      icon: RotateCcw,
      badge: pendingRemindersCount > 0 ? pendingRemindersCount : undefined,
      badgeColor: 'bg-rose-500',
    },
    {
      id: 'services',
      label: t('services'),
      icon: Scissors,
    },
    {
      id: 'bridal',
      label: t('bridal'),
      icon: Crown,
    },
    {
      id: 'perfect',
      label: t('perfect'),
      icon: Wand2,
    },
    {
      id: 'profile',
      label: t('profile'),
      icon: Store,
    },
    {
      id: 'sales',
      label: t('sales'),
      icon: Building2,
      highlight: true,
    },
    {
      id: 'owner_portal',
      label: t('owner_portal'),
      icon: Shield,
    },
    {
      id: 'settlement',
      label: t('settlement'),
      icon: Calculator,
      highlight: true,
    },
    {
      id: 'explorer',
      label: t('explorer'),
      icon: Code2,
    },
  ];

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-950/40">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight">FaceCard</span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-md">
                  V1.2 Commercial
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">{t('app_subtitle')}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Role Switcher */}
            <div className="hidden lg:flex items-center gap-1 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700/60 text-xs">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400">نقش کاربر:</span>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as UserRole)}
                className="bg-transparent text-amber-300 font-bold text-xs focus:outline-none cursor-pointer"
              >
                <option value="OWNER" className="bg-slate-900 text-white">مالک سالن (Owner)</option>
                <option value="MANAGER" className="bg-slate-900 text-white">مدیر داخلی (Manager)</option>
                <option value="RECEPTIONIST" className="bg-slate-900 text-white">پذیرش (Receptionist)</option>
                <option value="STAFF" className="bg-slate-900 text-white">آرایشگر / پرسنل (Staff)</option>
              </select>
            </div>

            {/* Onboarding Guide Trigger */}
            <button
              onClick={onOpenOnboarding}
              title="راهنمای راه‌اندازی سالن (Onboarding Guide)"
              className="p-1.5 rounded-lg bg-slate-800 border border-slate-700/60 text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition flex items-center gap-1"
            >
              <HelpCircle className="w-4 h-4 text-rose-400" />
              <span className="hidden md:inline">راه‌اندازی</span>
            </button>

            {/* View Mode Toggle */}
            <div className="bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60 flex items-center">
              <button
                onClick={() => setViewMode('phone')}
                title="شبیه‌ساز گوشی اندروید (Mobile Simulator)"
                className={`p-1.5 rounded-md text-xs flex items-center gap-1 transition ${
                  viewMode === 'phone'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span className="hidden md:inline">موبایل</span>
              </button>
              <button
                onClick={() => setViewMode('expanded')}
                title="نمای گسترده (Expanded Workspace)"
                className={`p-1.5 rounded-md text-xs flex items-center gap-1 transition ${
                  viewMode === 'expanded'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span className="hidden md:inline">گسترده</span>
              </button>
            </div>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'fa' ? 'en' : 'fa')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700/60 text-xs font-medium text-slate-200 hover:bg-slate-700 transition flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-rose-400" />
              <span>{language === 'fa' ? 'English (EN)' : 'فارسی (FA)'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Tab Bar for Expanded View */}
      {viewMode === 'expanded' && (
        <nav className="bg-slate-900 border-b border-slate-800/80 sticky top-[57px] z-30 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-medium border-b-2 transition relative ${
                    isActive
                      ? 'border-rose-500 text-rose-400 bg-rose-500/5'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold text-white ${
                        item.badgeColor || 'bg-amber-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && !isActive && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};
