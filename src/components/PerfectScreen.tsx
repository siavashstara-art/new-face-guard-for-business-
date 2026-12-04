import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SkinAnalysisResult, Customer } from '../types';
import {
  Wand2,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  Activity,
  Droplet,
  Flame,
  Layers,
  Scissors,
  CheckCircle2,
  User,
  Info,
} from 'lucide-react';

export const PerfectScreen: React.FC = () => {
  const {
    customers,
    perfectConfig,
    updatePerfectConfig,
    skinAnalyses,
    saveSkinAnalysis,
    hairColors,
    isRtl,
  } = useApp();

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(customers[0] || null);
  const [selectedHairColor, setSelectedHairColor] = useState(hairColors[0]);
  const [selectedFaceShape, setSelectedFaceShape] = useState<'OVAL' | 'SQUARE' | 'ROUND' | 'HEART'>(
    'OVAL'
  );

  // Diagnostic form state
  const [hydration, setHydration] = useState(72);
  const [redness, setRedness] = useState(25);
  const [texture, setTexture] = useState(80);
  const [skinType, setSkinType] = useState<'COMBINATION' | 'DRY' | 'OILY' | 'NORMAL'>('COMBINATION');
  const [analysisSavedMsg, setAnalysisSavedMsg] = useState(false);

  const calculateHealthScore = () => {
    return Math.round(hydration * 0.4 + (100 - redness) * 0.3 + texture * 0.3);
  };

  const handleSaveSkinTest = () => {
    if (!selectedCustomer) return;
    const score = calculateHealthScore();
    saveSkinAnalysis({
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.fullName,
      overallHealthScore: score,
      hydrationScore: hydration,
      rednessScore: redness,
      textureScore: texture,
      skinType: skinType,
      recommendedServices: [
        'پاکسازی عمیق پوست (فیشیال VIP)',
        'آبرسانی با دستگاه التراسونیک',
        'سرم آنتی‌اکسیدان ویتامین C',
      ],
    });

    setAnalysisSavedMsg(true);
    setTimeout(() => setAnalysisSavedMsg(false), 2500);
  };

  const faceShapes = [
    {
      id: 'OVAL',
      nameFa: 'بیضی (Oval)',
      recommendation:
        'بهترین فرم چهره، سازگار با تقریباً تمام مدل‌های هیرکات مدرن و فید کلاسیک، ریش متوسط آنکادر شده.',
    },
    {
      id: 'SQUARE',
      nameFa: 'مربعی (Square)',
      recommendation:
        'پیشنهاد فید کوتاه با حجم بالای سر جهت کشیده‌تر نشان دادن صورت؛ خط ریش نرم و زاویه‌دار.',
    },
    {
      id: 'ROUND',
      nameFa: 'گرد (Round)',
      recommendation:
        'کوتاهی لایه‌ای با حجم عمودی بالا، خط ریش باریک و ریش پرفسوری جهت شکستن گردی گونه‌ها.',
    },
    {
      id: 'HEART',
      nameFa: 'قلبی (Heart)',
      recommendation:
        'کوپ متوسط با چتری ملایم به پهلو، ریش کامل پرپشت در ناحیه چانه برای برقراری توازن فک.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-indigo-400" />
            <span>ماژول فناوری هوشمند Perfect (PerfectCapabilities)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            تحلیل سلامت پوست، شبیه‌ساز فرمول رنگ مو و راهنمای استایل متناسب با فرم هندسی چهره
          </p>
        </div>

        <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium self-start sm:self-auto">
          ماژول مستقل Script 05
        </span>
      </div>

      {/* Feature Activation Switches */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <h3 className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>فعالسازی یا غیرفعالسازی قابلیت‌های ماژول Perfect</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-300 font-medium">آنالیز پوست و فیشیال</span>
            <button
              onClick={() =>
                updatePerfectConfig({
                  ...perfectConfig,
                  isSkinAnalysisEnabled: !perfectConfig.isSkinAnalysisEnabled,
                })
              }
            >
              {perfectConfig.isSkinAnalysisEnabled ? (
                <ToggleRight className="w-6 h-6 text-emerald-400" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-slate-500" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-300 font-medium">شبیه‌ساز فرمول رنگ مو</span>
            <button
              onClick={() =>
                updatePerfectConfig({
                  ...perfectConfig,
                  isHairColorSimulatorEnabled: !perfectConfig.isHairColorSimulatorEnabled,
                })
              }
            >
              {perfectConfig.isHairColorSimulatorEnabled ? (
                <ToggleRight className="w-6 h-6 text-emerald-400" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-slate-500" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs text-slate-300 font-medium">راهنمای فرم هندسی چهره</span>
            <button
              onClick={() =>
                updatePerfectConfig({
                  ...perfectConfig,
                  isFaceShapeAdvisorEnabled: !perfectConfig.isFaceShapeAdvisorEnabled,
                })
              }
            >
              {perfectConfig.isFaceShapeAdvisorEnabled ? (
                <ToggleRight className="w-6 h-6 text-emerald-400" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-slate-500" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 1. Skin Diagnostic Card */}
      {perfectConfig.isSkinAnalysisEnabled && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-500" />
              <h3 className="font-bold text-base text-white">
                آنالایزر تشخیصی پوست (Skin Diagnostic Engine)
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">مشتری:</span>
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => {
                  const c = customers.find((item) => item.id === e.target.value);
                  setSelectedCustomer(c || null);
                }}
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Metric Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5 text-blue-400" />
                  <span>آبرسانی (Hydration)</span>
                </span>
                <span className="font-bold text-blue-400">{hydration}٪</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={hydration}
                onChange={(e) => setHydration(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  <span>التهاب و قرمزی (Redness)</span>
                </span>
                <span className="font-bold text-rose-400">{redness}٪</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={redness}
                onChange={(e) => setRedness(Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>بافت و لطافت (Texture)</span>
                </span>
                <span className="font-bold text-amber-400">{texture}٪</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={texture}
                onChange={(e) => setTexture(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white text-center min-w-24 shadow-md">
                <span className="text-[10px] block opacity-80">امتیاز سلامت پوست</span>
                <span className="text-xl font-black">{calculateHealthScore()} / ۱۰۰</span>
              </div>
              <p className="text-xs text-slate-300 leading-snug">
                پیشنهاد سالن: استفاده از پکیج فیشیال VIP و ماسک آبرسان جلبک دریایی.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {analysisSavedMsg && (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>در پرونده مشتری ذخیره شد</span>
                </span>
              )}
              <button
                onClick={handleSaveSkinTest}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-950/40"
              >
                ثبت ارزیابی در پرونده مشتری
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Virtual Hair Color Simulator */}
      {perfectConfig.isHairColorSimulatorEnabled && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>پالت تخصصی شبیه‌ساز رنگ مو و فرمولاسیون (Hair Color Engine)</span>
            </h3>
            <span className="text-xs text-slate-400">تطبیق کاتالوگ رنگ با اکسیدان</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {hairColors.map((color) => {
              const isSelected = selectedHairColor.id === color.id;
              return (
                <div
                  key={color.id}
                  onClick={() => setSelectedHairColor(color)}
                  className={`cursor-pointer p-3 rounded-xl border bg-slate-950 transition text-center space-y-2 ${
                    isSelected
                      ? 'border-rose-500 ring-2 ring-rose-500/30'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div
                    className="w-12 h-12 rounded-full mx-auto shadow-md border-2 border-white/20"
                    style={{ backgroundColor: color.hexColor }}
                  />
                  <div>
                    <h4 className="font-bold text-xs text-white">{color.nameFa}</h4>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {color.nameEn}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Color Details & Formula */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] text-rose-400 font-bold block mb-1">
                فرمولاسیون اجرایی رنگ انتخابی: {selectedHairColor.nameFa}
              </span>
              <p className="text-xs text-white font-mono font-bold dir-ltr text-right">
                {selectedHairColor.salonFormulaCode}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                توصیه تخصصی: {selectedHairColor.brandRecommendation}
              </p>
            </div>

            <button
              onClick={() => {
                alert(`فرمول «${selectedHairColor.salonFormulaCode}» جهت استفاده در فاکتور بعدی کپی شد.`);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium transition shrink-0"
            >
              کپی فرمول به یادداشت مشتری
            </button>
          </div>
        </div>
      )}

      {/* 3. Face Shape & Beard Trimming Recommendations */}
      {perfectConfig.isFaceShapeAdvisorEnabled && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-emerald-400" />
            <span>مشاور استایل متناسب با فرم هندسی چهره و ریش</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {faceShapes.map((shape) => (
              <button
                key={shape.id}
                onClick={() => setSelectedFaceShape(shape.id as typeof selectedFaceShape)}
                className={`p-3 rounded-xl border text-xs font-bold transition ${
                  selectedFaceShape === shape.id
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {shape.nameFa}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[11px] text-emerald-400 font-bold block mb-1">
              پیشنهاد استایلیست فیس‌کارت برای فرم چهره {faceShapes.find((s) => s.id === selectedFaceShape)?.nameFa}:
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              {faceShapes.find((s) => s.id === selectedFaceShape)?.recommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
