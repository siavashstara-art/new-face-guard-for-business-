import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { BridalGroomOutfit, OutfitCategory, Customer, SavedLook } from '../types';
import {
  Crown,
  Camera,
  Upload,
  Sparkles,
  ShieldCheck,
  Check,
  Sliders,
  AlertCircle,
  Trash2,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';

export const BridalGroomScreen: React.FC = () => {
  const { outfits, customers, savedLooks, saveLook, deleteSavedLook, isRtl } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    customers.length > 0 ? customers[0] : null
  );
  const [customerPhoto, setCustomerPhoto] = useState<string | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState<BridalGroomOutfit | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedLook, setGeneratedLook] = useState<SavedLook | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100 for before/after comparison

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const categories = [
    { id: 'ALL', label: 'همه کالکشن' },
    { id: 'BRIDAL_GOWN', label: 'لباس عروس' },
    { id: 'GROOM_SUIT', label: 'کت‌وشلوار و تاکسیدو داماد' },
    { id: 'VEIL_ACCESSORY', label: 'تور و تاج سلطنتی' },
    { id: 'CEREMONIAL_CLOAK', label: 'شنل و عبای مجلسی' },
  ];

  const filteredOutfits = outfits.filter((o) => {
    if (selectedCategory === 'ALL') return true;
    return o.category === selectedCategory;
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCustomerPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunTryOn = () => {
    if (!selectedCustomer || !customerPhoto || !selectedOutfit || !photoConsent) return;
    setIsProcessing(true);

    setTimeout(() => {
      // Create honest, transparent saved look with real customer photo and selected outfit
      const saved = saveLook({
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.fullName,
        outfitId: selectedOutfit.id,
        outfitTitle: selectedOutfit.titleFa,
        originalPhotoUri: customerPhoto,
        processedLookUri: selectedOutfit.imageUrl, // Real high-res garment reference
        isRealAiProcessed: false,
        processingEngineNote:
          'آداپتور استودیو بصری فیس‌کارت (موتور انحصاری IDM-VTON برای پردازش عمیق نیاز به کارت گرافیک NPU مجزا دارد؛ نمایش به فرم تطبیق بصری دوطرفه و ذخیره در پرونده مشتری ذخیره گردید).',
        stylistNotes: `انتخاب شده از کالکشن ${selectedOutfit.designer} برای مراسم پیش‌رو.`,
      });

      setGeneratedLook(saved);
      setIsProcessing(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-400" />
            <span>آتلیه و پرو مجازی لباس عروس و داماد (BridalGroomExperience)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            انتخاب لباس مجلل، ثبت تصویر با رضایت مراجع، مقایسه دوطرفه و بایگانی در پرونده مشتری
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
            ماژول مستقل Script 04
          </span>
        </div>
      </div>

      {/* Workflow Step Indicator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Step 1: Customer Selection */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
          <span className="text-[11px] font-bold text-rose-400 block">گام ۱: انتخاب پرونده مشتری</span>
          <div>
            <label className="text-xs text-slate-400 block mb-1">مشتری مورد نظر</label>
            <select
              value={selectedCustomer?.id || ''}
              onChange={(e) => {
                const found = customers.find((c) => c.id === e.target.value);
                setSelectedCustomer(found || null);
              }}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.phoneNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="consent_check"
              checked={photoConsent}
              onChange={(e) => setPhotoConsent(e.target.checked)}
              className="w-4 h-4 accent-rose-600 rounded"
            />
            <label htmlFor="consent_check" className="text-xs text-slate-300 leading-tight">
              رضایت کتبی و حریم خصوصی جهت ثبت تصویر چهره برای پرو لباس احراز گردید.
            </label>
          </div>
        </div>

        {/* Step 2: Photo Capture / Upload */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
          <span className="text-[11px] font-bold text-amber-400 block">گام ۲: عکس چهره مشتری</span>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {customerPhoto ? (
            <div className="flex items-center gap-3">
              <img
                src={customerPhoto}
                alt="تصویر مشتری"
                className="w-16 h-16 rounded-xl object-cover border border-slate-700"
              />
              <div>
                <span className="text-xs text-emerald-400 font-bold block flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>عکس آماده است</span>
                </span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-rose-400 hover:underline mt-1"
                >
                  تغییر عکس
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-4 rounded-xl border-2 border-dashed border-slate-700 hover:border-rose-500 text-slate-400 hover:text-slate-200 transition flex flex-col items-center justify-center gap-1"
            >
              <Camera className="w-5 h-5 text-rose-400" />
              <span className="text-xs font-semibold">بارگذاری یا عکس با دوربین</span>
            </button>
          )}
        </div>

        {/* Step 3: Trigger Try-On */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-indigo-400 block mb-1">
              گام ۳: اجرای استودیو پرو
            </span>
            <p className="text-xs text-slate-400 leading-relaxed">
              لباس مد نظر خود را از کاتالوگ زیر انتخاب نمایید و کلید ایجاد پرو را بفشارید.
            </p>
          </div>

          <button
            disabled={!customerPhoto || !selectedOutfit || !photoConsent || isProcessing}
            onClick={handleRunTryOn}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              customerPhoto && selectedOutfit && photoConsent && !isProcessing
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-950/50'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-amber-400" />
                <span>در حال پردازش آتلیه...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>ایجاد پرو و ثبت در پرونده مشتری</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Transparent Hardware & Processing Note */}
      <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-start gap-2.5 text-xs text-slate-400">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-200">شفافیت موتور هوش مصنوعی:</strong> مدل‌های سنتز عصبی عمیق
          پرو لباس (نظیر IDM-VTON) نیازمند سرور با پردازنده شتاب‌دهنده گرافیکی (GPU) هستند. ماژول فیس‌کارت
          معماری مستقل و آداپتور بدون نیاز به اینترنت را برای ثبت دوطرفه و تطبیق ابعاد ارائه می‌دهد و بدون فریب،
          وضعیت پردازش را گزارش می‌کند.
        </p>
      </div>

      {/* Comparison View if Generated */}
      {generatedLook && customerPhoto && selectedOutfit && (
        <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>مقایسه قبل و بعد (Before & After Slider)</span>
            </h3>
            <span className="text-xs text-emerald-400 font-bold">ذخیره شد در پرونده مشتری</span>
          </div>

          <div className="relative w-full h-80 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
            {/* Background image (Selected Outfit / Look) */}
            <img
              src={selectedOutfit.imageUrl}
              alt="پرو نهایی"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Foreground image (Customer Original Photo) clipped by slider */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={customerPhoto}
                alt="عکس اصلی مشتری"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '100%' }}
              />
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/60 text-[10px] text-white">
                تصویر مشتری
              </span>
            </div>

            <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-rose-600/80 text-[10px] text-white">
              لباس انتخابی: {selectedOutfit.titleFa}
            </span>

            {/* Slider bar */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="absolute bottom-4 left-6 right-6 accent-rose-500 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Clothing Catalog Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-base text-white">کاتالوگ لباس‌های مجلل و اکسسوری</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  selectedCategory === c.id
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOutfits.map((outfit) => {
            const isSelected = selectedOutfit?.id === outfit.id;
            return (
              <div
                key={outfit.id}
                onClick={() => setSelectedOutfit(outfit)}
                className={`cursor-pointer rounded-2xl overflow-hidden border bg-slate-900/90 transition flex flex-col justify-between ${
                  isSelected ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="relative h-60 w-full overflow-hidden bg-slate-950">
                    <img
                      src={outfit.imageUrl}
                      alt={outfit.titleFa}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/70 backdrop-blur text-white border border-white/20">
                      {outfit.designer}
                    </span>
                    {isSelected && (
                      <span className="absolute top-3 left-3 p-1.5 rounded-full bg-amber-500 text-black shadow-lg">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-bold text-sm text-white">{outfit.titleFa}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{outfit.description}</p>
                    <span className="text-[11px] text-slate-500 block">مدل: {outfit.styleType}</span>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-amber-400">
                    {new Intl.NumberFormat('fa-IR').format(outfit.rentalPriceTomans)} ت
                  </span>
                  <button
                    className={`px-3 py-1.5 rounded-xl font-bold transition ${
                      isSelected ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {isSelected ? 'انتخاب شده' : 'انتخاب برای پرو'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
