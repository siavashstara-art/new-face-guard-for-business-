import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Store,
  Clock,
  Phone,
  Instagram,
  Send,
  Save,
  Download,
  Upload,
  Shield,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Building,
  Lock,
} from 'lucide-react';
import { UserRole } from '../types';

export const SalonProfileScreen: React.FC = () => {
  const {
    profile,
    updateProfile,
    activeRole,
    setActiveRole,
    permissions,
    exportBackup,
    restoreBackup,
    resetDatabase,
    isRtl,
  } = useApp();

  const [name, setName] = useState(profile.name);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [phone, setPhone] = useState(profile.phoneNumber);
  const [address, setAddress] = useState(profile.address);
  const [instagram, setInstagram] = useState(profile.instagramHandle);
  const [telegram, setTelegram] = useState(profile.telegramHandle || '@facecard_vip');
  const [openTime, setOpenTime] = useState(profile.openTime || '10:00');
  const [closeTime, setCloseTime] = useState(profile.closeTime || '21:00');
  const [closedFriday, setClosedFriday] = useState(profile.weeklyClosedDays.includes(7));
  const [bufferMinutes, setBufferMinutes] = useState(profile.appointmentBufferMinutes || 15);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...profile,
      name,
      ownerName,
      phoneNumber: phone,
      address,
      instagramHandle: instagram,
      telegramHandle: telegram,
      openTime,
      closeTime,
      weeklyClosedDays: closedFriday ? [7] : [],
      appointmentBufferMinutes: bufferMinutes,
      workingHours: `${openTime} الی ${closeTime} (${closedFriday ? 'جمعه‌ها تعطیل' : 'تمام روزها'})`,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDownloadBackup = () => {
    const backup = exportBackup();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `FaceCard_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          const result = restoreBackup(parsed);
          setRestoreMessage(result.message);
          setTimeout(() => setRestoreMessage(null), 4000);
        } catch {
          setRestoreMessage('فایل انتخاب‌شده نامعتبر است.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Store className="w-5 h-5 text-rose-500" />
            <span>تنظیمات هویت تجاری سالن، ساعات کاری و پشتیبان‌گیری</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            پیکربندی اطلاعات سالن، روزهای تعطیل، فاصله بین نوبت‌ها و استخراج بکاپ داده‌ها
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 self-start sm:self-auto bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
            <CheckCircle2 className="w-4 h-4" />
            <span>تنظیمات با موفقیت ذخیره شد</span>
          </span>
        )}
      </div>

      {/* Main Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Building className="w-4 h-4 text-rose-400" />
            <span>مشخصات عمومی و اطلاعات تماس</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">نام رسمی سالن زیبایی</label>
              <input
                type="text"
                disabled={!permissions.canEditSalonSettings}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">نام مالک / مدیریت مجموعه</label>
              <input
                type="text"
                disabled={!permissions.canEditSalonSettings}
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">شماره تلفن سالن</label>
              <input
                type="text"
                disabled={!permissions.canEditSalonSettings}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">آدرس اینستاگرام</label>
              <input
                type="text"
                disabled={!permissions.canEditSalonSettings}
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs text-slate-400 block mb-1">نشانی دقیق سالن</label>
              <input
                type="text"
                disabled={!permissions.canEditSalonSettings}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Operating Hours & Scheduling Rules */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>قوانین نوبت‌دهی، ساعات کاری و روزهای تعطیل</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">ساعت بازگشایی سالن</label>
              <input
                type="time"
                disabled={!permissions.canEditSalonSettings}
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">ساعت اتمام کار سالن</label>
              <input
                type="time"
                disabled={!permissions.canEditSalonSettings}
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                فاصله استراحت / آماده‌سازی بین دو نوبت (دقیقه)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                step={5}
                disabled={!permissions.canEditSalonSettings}
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-amber-400 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
            <input
              type="checkbox"
              id="friday_closed"
              disabled={!permissions.canEditSalonSettings}
              checked={closedFriday}
              onChange={(e) => setClosedFriday(e.target.checked)}
              className="w-4 h-4 accent-rose-600 rounded"
            />
            <label htmlFor="friday_closed" className="text-xs text-slate-300">
              روزهای جمعه سالن تعطیل است و در جدول نوبت‌دهی رزرو ثبت نشود.
            </label>
          </div>
        </div>

        {permissions.canEditSalonSettings && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-950/40 transition active:scale-95 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>ذخیره تغییرات سالن</span>
            </button>
          </div>
        )}
      </form>

      {/* Role & Access Permissions */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>سطوح دسترسی و نقش‌های کاربری (User Roles & Permissions)</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['OWNER', 'MANAGER', 'RECEPTIONIST', 'STAFF'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => setActiveRole(r)}
              className={`p-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                activeRole === r
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              {r === 'OWNER' && 'مالک سالن'}
              {r === 'MANAGER' && 'مدیر داخلی'}
              {r === 'RECEPTIONIST' && 'پذیرش'}
              {r === 'STAFF' && 'پرسنل / آرایشگر'}
            </button>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1">
          <p>
            • دسترسی ویرایش اطلاعات سالن:{' '}
            <span className={permissions.canEditSalonSettings ? 'text-emerald-400' : 'text-rose-400'}>
              {permissions.canEditSalonSettings ? 'مجاز' : 'محدود شده'}
            </span>
          </p>
          <p>
            • دسترسی حذف پرونده مشتریان:{' '}
            <span className={permissions.canDeleteCustomer ? 'text-emerald-400' : 'text-rose-400'}>
              {permissions.canDeleteCustomer ? 'مجاز' : 'محدود شده (فقط مالک سالن)'}
            </span>
          </p>
          <p>
            • دسترسی استخراج پشتیبان کامل پایگاه داده:{' '}
            <span className={permissions.canExportDatabase ? 'text-emerald-400' : 'text-rose-400'}>
              {permissions.canExportDatabase ? 'مجاز' : 'محدود شده'}
            </span>
          </p>
        </div>
      </div>

      {/* Backup & Data Protection Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Lock className="w-4 h-4 text-cyan-400" />
          <span>حفاظت از داده‌ها، پشتیبان‌گیری و بازیابی (Data Protection & Backup)</span>
        </h3>

        <p className="text-xs text-slate-400 leading-relaxed">
          داده‌های شما ۱۰۰٪ به‌صورت محلی در دستگاه ذخیره می‌شوند و بدون اجازه شما در هیچ سرور خارجی
          آپلود نخواهند شد. می‌توانید در هر زمان از کلیه جداول و پرونده‌ها خروجی استاندارد JSON تهیه فرمایید.
        </p>

        {restoreMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            {restoreMessage}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {permissions.canExportDatabase && (
            <button
              onClick={handleDownloadBackup}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 flex items-center gap-2 transition"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>دانلود فایل پشتیبان کامل (JSON Backup)</span>
            </button>
          )}

          {permissions.canExportDatabase && (
            <>
              <input
                type="file"
                accept=".json"
                ref={fileInputRef}
                onChange={handleRestoreFile}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 flex items-center gap-2 transition"
              >
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>بازیابی از فایل پشتیبان</span>
              </button>
            </>
          )}

          {permissions.canEditSalonSettings && (
            <button
              onClick={() => {
                if (window.confirm('آیا مایلید پایگاه داده با داده‌های استاندارد دمو مجدداً مقداردهی شود؟')) {
                  resetDatabase();
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 text-xs font-bold border border-rose-900/50 flex items-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4 text-rose-400" />
              <span>بازنشانی داده‌های نمونه اولیه (Seed)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
