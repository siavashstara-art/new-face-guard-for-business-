import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Store,
  Clock,
  Scissors,
  UserCheck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  X,
} from 'lucide-react';

export const OnboardingModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { profile, updateProfile, isRtl } = useApp();
  const [step, setStep] = useState(1);

  const [salonName, setSalonName] = useState(profile.name);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [salonPhone, setSalonPhone] = useState(profile.phoneNumber);
  const [openTime, setOpenTime] = useState(profile.openTime || '10:00');
  const [closeTime, setCloseTime] = useState(profile.closeTime || '21:00');
  const [bufferTime, setBufferTime] = useState(profile.appointmentBufferMinutes || 15);

  if (!isOpen) return null;

  const handleFinish = () => {
    updateProfile({
      ...profile,
      name: salonName,
      ownerName: ownerName,
      phoneNumber: salonPhone,
      openTime: openTime,
      closeTime: closeTime,
      appointmentBufferMinutes: bufferTime,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-rose-900/40 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-rose-500" />
            <h3 className="font-bold text-base text-white">
              راه‌اندازی سالن با فیس‌کارت (Salon Onboarding)
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-between text-xs text-slate-400 px-3">
          <span className={step >= 1 ? 'text-rose-400 font-bold' : ''}>۱. هویت سالن</span>
          <span>•</span>
          <span className={step >= 2 ? 'text-rose-400 font-bold' : ''}>۲. ساعات و نوبت‌ها</span>
          <span>•</span>
          <span className={step >= 3 ? 'text-rose-400 font-bold' : ''}>۳. پایان راه‌اندازی</span>
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200">مشخصات اولیه سالن زیبایی</h4>
            <div>
              <label className="text-xs text-slate-400 block mb-1">نام سالن یا آرایشگاه</label>
              <input
                type="text"
                value={salonName}
                onChange={(e) => setSalonName(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">نام مدیر / موسس</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">شماره تماس اصلی سالن</label>
              <input
                type="text"
                value={salonPhone}
                onChange={(e) => setSalonPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200">تنظیم ساعات کاری سالن و فاصله نوبت‌ها</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">ساعت بازگشایی</label>
                <input
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">ساعت پایان کار</label>
                <input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                فاصله استراحت و ضدعفونی بین نوبت‌ها (دقیقه)
              </label>
              <input
                type="number"
                min={0}
                max={45}
                value={bufferTime}
                onChange={(e) => setBufferTime(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-amber-400 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="font-bold text-base text-white">سالن شما با موفقیت پیکربندی شد!</h4>
              <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto leading-relaxed">
                اکنون می‌توانید نوبت‌ها را ثبت، مشتریان را مدیریت و بازگشت مراجعین را به کمک هوش
                تجاری فیس‌کارت دوبرابر نمایید.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          {step > 1 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
            >
              قبلی
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 text-xs"
            >
              رد کردن
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40"
            >
              بعدی
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40"
            >
              ورود به داشبورد کاری
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
