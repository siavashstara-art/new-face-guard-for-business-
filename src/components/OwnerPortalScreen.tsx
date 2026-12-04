import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { FaceCardStorageEngine } from '../db/storage';
import { OwnerPortalService } from '../db/ownerPortalService';
import { SubscriptionService } from '../db/subscriptionService';
import {
  ClaimStatus,
  CommercialPlan,
  OfficialSalonProfile,
  OwnerAccount,
  SalonClaimRequest,
  SalonPhoto,
  SalonPhotoCategory,
  VerificationMethod,
} from '../types';
import {
  ShieldCheck,
  UserCheck,
  LogOut,
  FileCheck2,
  Camera,
  CreditCard,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Star,
  Trash2,
  Edit3,
  Clock,
  Lock,
  Building2,
  ClipboardList,
  BarChart3,
  Download,
  RefreshCw,
} from 'lucide-react';

export const OwnerPortalScreen: React.FC = () => {
  const { services, staff, appointments, customers, refreshData, exportBackup } = useApp();

  const [portalTab, setPortalTab] = useState<
    'overview' | 'claims' | 'profile' | 'photos' | 'plans' | 'admin'
  >('overview');

  // Auth & Owner Session State
  const [currentOwner, setCurrentOwner] = useState<OwnerAccount | null>(() =>
    OwnerPortalService.getCurrentOwner()
  );
  const [authMode, setAuthMode] = useState<'SIGNIN' | 'REGISTER' | 'RECOVERY'>('REGISTER');
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
  });
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);
  const backendCap = OwnerPortalService.getAuthBackendCapability();

  // Directory & Claims
  const directorySalons = FaceCardStorageEngine.getDirectorySalons();
  const [claims, setClaims] = useState<SalonClaimRequest[]>(() => OwnerPortalService.getClaims());
  const [selectedClaimSalonId, setSelectedClaimSalonId] = useState<string>(
    () => directorySalons[0]?.id || ''
  );
  const [claimSearch, setClaimSearch] = useState('');
  const [claimForm, setClaimForm] = useState({
    contactPerson: '',
    phoneNumber: '',
    email: '',
    verificationMethod: 'DOCUMENT_UPLOAD' as VerificationMethod,
    evidenceReference: '',
    verificationNotes: '',
  });
  const [claimMessage, setClaimMessage] = useState<string | null>(null);

  // Active Verified Salon Selection (for Owner workspace)
  const verifiedSalonIds = currentOwner?.verifiedSalonIds || [];
  const [activeOwnedSalonId, setActiveOwnedSalonId] = useState<string>(
    () => verifiedSalonIds[0] || ''
  );

  // Refresh helper
  const reloadPortalState = (ownerOverride?: OwnerAccount | null) => {
    const o = ownerOverride !== undefined ? ownerOverride : OwnerPortalService.getCurrentOwner();
    setCurrentOwner(o);
    setClaims(OwnerPortalService.getClaims());
    if (o && o.verifiedSalonIds.length > 0 && !o.verifiedSalonIds.includes(activeOwnedSalonId)) {
      setActiveOwnedSalonId(o.verifiedSalonIds[0]);
    }
    refreshData();
  };

  // Official Profile editing state
  const officialProfile: OfficialSalonProfile | null = useMemo(() => {
    if (!currentOwner || !activeOwnedSalonId) return null;
    try {
      return OwnerPortalService.getOfficialProfileForOwner(currentOwner.id, activeOwnedSalonId);
    } catch {
      return null;
    }
  }, [currentOwner, activeOwnedSalonId, claims]);

  const [profileDraft, setProfileDraft] = useState<OfficialSalonProfile | null>(null);
  const effectiveProfile = profileDraft && profileDraft.salonId === activeOwnedSalonId ? profileDraft : officialProfile;
  const [profileSaveMsg, setProfileSaveMsg] = useState<string | null>(null);

  // Photos for active verified salon (Protected by assertOwnerAuthorizedForSalon)
  const [photoRefreshTick, setPhotoRefreshTick] = useState(0);
  const [rejectReasonInput, setRejectReasonInput] = useState<Record<string, string>>({});
  const [editingCaptionId, setEditingCaptionId] = useState<string | null>(null);
  const [captionDraft, setCaptionDraft] = useState('');
  const [replaceUriDraft, setReplaceUriDraft] = useState('');
  const [photoErrorMsg, setPhotoErrorMsg] = useState<string | null>(null);

  const ownedSalonPhotos: SalonPhoto[] = useMemo(() => {
    if (!currentOwner || !activeOwnedSalonId) return [];
    try {
      return OwnerPortalService.getSalonPhotosForOwner(currentOwner.id, activeOwnedSalonId);
    } catch {
      return [];
    }
  }, [currentOwner, activeOwnedSalonId, photoRefreshTick]);

  const officialApprovedPhotos = useMemo(() => {
    if (!activeOwnedSalonId) return [];
    return OwnerPortalService.getOfficialApprovedPhotos(activeOwnedSalonId);
  }, [activeOwnedSalonId, photoRefreshTick]);

  // Plans & Subscriptions (Script 14)
  const [plans, setPlans] = useState<CommercialPlan[]>(() => SubscriptionService.getPlans());
  const targetSubSalonId = activeOwnedSalonId || 'salon_main';
  const [subTick, setSubTick] = useState(0);
  const subscription = useMemo(
    () => SubscriptionService.getSalonSubscription(targetSubSalonId),
    [targetSubSalonId, subTick]
  );
  const paymentIntents = useMemo(
    () => SubscriptionService.getPaymentIntents(targetSubSalonId),
    [targetSubSalonId, subTick]
  );
  const [subFeedback, setSubFeedback] = useState<string | null>(null);
  const paymentProviderStatus = SubscriptionService.getPaymentProviderStatus();

  const onboardingChecklist = useMemo(
    () => SubscriptionService.computeOnboardingChecklist(currentOwner?.id || null, activeOwnedSalonId || null),
    [currentOwner, activeOwnedSalonId, officialProfile, photoRefreshTick, subTick, services, staff]
  );
  const completedStepsCount = onboardingChecklist.filter((i) => i.completed).length;
  const completionPct = Math.round((completedStepsCount / onboardingChecklist.length) * 100);

  const adminOverview = useMemo(
    () => SubscriptionService.getAdminPlatformOverview(),
    [claims, subTick, plans]
  );
  const auditLogs = useMemo(
    () => OwnerPortalService.getAuditLogs(activeOwnedSalonId || undefined),
    [activeOwnedSalonId, claims, profileSaveMsg, photoRefreshTick, subTick]
  );

  // --- Auth Handlers ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await OwnerPortalService.registerOwner(authForm);
    if (!res.success) {
      setAuthFeedback(res.error || 'خطا در ثبت‌نام');
      return;
    }
    setAuthFeedback('حساب مالک با رمزنگاری محلی PBKDF2 ایجاد شد.');
    reloadPortalState(res.owner || null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await OwnerPortalService.signInOwner(authForm.email, authForm.password);
    if (!res.success) {
      setAuthFeedback(res.error || 'خطا در ورود');
      return;
    }
    setAuthFeedback(null);
    reloadPortalState(res.owner || null);
  };

  const handleSignOut = () => {
    OwnerPortalService.signOutOwner();
    setProfileDraft(null);
    setActiveOwnedSalonId('');
    reloadPortalState(null);
  };

  // --- Claim Handlers ---
  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOwner) {
      setClaimMessage('ابتدا وارد حساب کاربری مالک شوید.');
      return;
    }
    const dirSalon = directorySalons.find((s) => s.id === selectedClaimSalonId);
    if (!dirSalon) return;

    const res = OwnerPortalService.submitSalonClaim({
      ownerId: currentOwner.id,
      salon: dirSalon,
      contactPerson: claimForm.contactPerson || currentOwner.fullName,
      phoneNumber: claimForm.phoneNumber || currentOwner.phoneNumber,
      email: claimForm.email || currentOwner.email,
      verificationMethod: claimForm.verificationMethod,
      evidenceReference: claimForm.evidenceReference,
      verificationNotes: claimForm.verificationNotes,
    });

    if (!res.success) {
      setClaimMessage(res.error || 'خطا در ثبت درخواست مالکیت');
      return;
    }

    setClaimMessage('درخواست مالکیت با وضعیت «در انتظار بررسی» ثبت شد. انتخاب سالن به تنهایی مالکیت ایجاد نمی‌کند.');
    reloadPortalState();
  };

  const handleAdminTransitionClaim = (claimId: string, status: ClaimStatus) => {
    const res = OwnerPortalService.updateClaimStatus(
      claimId,
      status,
      `تغییر وضعیت بررسی احراز هویت به ${status}`
    );
    if (res.success && status === 'APPROVED' && res.claim) {
      setActiveOwnedSalonId(res.claim.salonId);
    }
    reloadPortalState();
  };

  // --- Profile Editing ---
  const handleSaveOfficialProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOwner || !effectiveProfile) return;
    try {
      const saved = OwnerPortalService.updateOfficialProfile(currentOwner.id, effectiveProfile);
      setProfileDraft(saved);
      setProfileSaveMsg('تغییرات پروفایل رسمی ذخیره و در تاریخچه ممیزی (Audit Log) ثبت شد. منبع دایرکتوری عمومی حفظ گردید.');
      setTimeout(() => setProfileSaveMsg(null), 4000);
    } catch (err) {
      setProfileSaveMsg(String(err));
    }
  };

  // --- Photo Approval Actions ---
  const handlePhotoAction = (fn: () => void) => {
    setPhotoErrorMsg(null);
    try {
      fn();
      setPhotoRefreshTick((t) => t + 1);
    } catch (err) {
      setPhotoErrorMsg(String(err));
    }
  };

  // --- Plan & Subscription Actions ---
  const handleRequestPlan = (plan: CommercialPlan) => {
    if (!currentOwner || !activeOwnedSalonId) {
      setSubFeedback('ابتدا مالکیت یک سالن را احراز و انتخاب نمایید.');
      return;
    }
    try {
      const res = SubscriptionService.requestPlanChange({
        salonId: activeOwnedSalonId,
        ownerId: currentOwner.id,
        targetPlanId: plan.id,
      });
      setSubTick((t) => t + 1);
      setSubFeedback(res.paymentIntent.note);
    } catch (err) {
      setSubFeedback(String(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Security & Architecture Transparency Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-white">پورتال مالک سالن، ثبت مالکیت، تایید عکس و اشتراک</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded">
                  اسکریپت ۱۳ و ۱۴
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                احراز هویت مالک، فضای کاری رسمی مجزا از دمو، تایید عکس‌های ویزیتور و مدیریت پلن‌های تجاری
              </p>
            </div>
          </div>

          {currentOwner && (
            <div className="flex items-center gap-3 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800 text-xs">
              <div>
                <div className="font-bold text-emerald-300">{currentOwner.fullName}</div>
                <div className="text-[10px] text-slate-400">
                  سالن‌های تاییدشده: {currentOwner.verifiedSalonIds.length} مورد
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400"
                title="خروج از حساب مالک"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-200 flex items-start gap-2">
          <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{backendCap.requiresBackendNote}</span>
        </div>
      </div>

      {/* Authentication Gate if not signed in */}
      {!currentOwner ? (
        <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3 text-xs">
            <button
              onClick={() => {
                setAuthMode('REGISTER');
                setAuthFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold ${
                authMode === 'REGISTER' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              ثبت‌نام مالک سالن
            </button>
            <button
              onClick={() => {
                setAuthMode('SIGNIN');
                setAuthFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold ${
                authMode === 'SIGNIN' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              ورود مالک
            </button>
            <button
              onClick={() => {
                setAuthMode('RECOVERY');
                setAuthFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold ${
                authMode === 'RECOVERY' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              بازیابی رمز
            </button>
          </div>

          {authFeedback && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {authFeedback}
            </div>
          )}

          {authMode === 'RECOVERY' ? (
            <div className="space-y-3 text-xs">
              <p className="text-slate-300">
                {OwnerPortalService.requestPasswordRecovery(authForm.email || 'حساب مالک').message}
              </p>
            </div>
          ) : (
            <form onSubmit={authMode === 'REGISTER' ? handleRegister : handleSignIn} className="space-y-3 text-xs">
              {authMode === 'REGISTER' && (
                <>
                  <div>
                    <label className="block text-slate-400 mb-1">نام و نام خانوادگی مالک</label>
                    <input
                      required
                      type="text"
                      value={authForm.fullName}
                      onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                      placeholder="مثال: خانم مریم صادقی"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">شماره موبایل</label>
                    <input
                      required
                      type="text"
                      value={authForm.phoneNumber}
                      onChange={(e) => setAuthForm({ ...authForm, phoneNumber: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono"
                      placeholder="0912..."
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-slate-400 mb-1">
                  {authMode === 'REGISTER' ? 'ایمیل کاری' : 'ایمیل یا شماره موبایل'}
                </label>
                <input
                  required
                  type="text"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono"
                  placeholder="owner@salon.ir"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">رمز عبور (حداقل ۸ کاراکتر — بدون رمز پیش‌فرض)</label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
              >
                {authMode === 'REGISTER' ? 'ایجاد حساب مالک سالن' : 'ورود به پورتال مالک'}
              </button>
            </form>
          )}
        </div>
      ) : (
        <>
          {/* Verified Salon Selector + Portal Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3 rounded-2xl">
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {[
                { id: 'overview', label: 'داشبورد و چک‌لیست', icon: ClipboardList },
                { id: 'claims', label: 'ثبت و پیگیری مالکیت', icon: FileCheck2 },
                { id: 'profile', label: 'پروفایل رسمی سالن', icon: Building2 },
                { id: 'photos', label: 'تایید و گالری عکس‌ها', icon: Camera },
                { id: 'plans', label: 'پلن‌ها و اشتراک تجاری', icon: CreditCard },
                { id: 'admin', label: 'نمای کل ادمین پلتفرم', icon: BarChart3 },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setPortalTab(tab.id as typeof portalTab)}
                    className={`px-3 py-2 rounded-xl font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                      portalTab === tab.id ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {verifiedSalonIds.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">سالن رسمی فعال:</span>
                <select
                  value={activeOwnedSalonId}
                  onChange={(e) => setActiveOwnedSalonId(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-emerald-300 font-bold"
                >
                  {verifiedSalonIds.map((id) => {
                    const s = directorySalons.find((d) => d.id === id);
                    return (
                      <option key={id} value={id}>
                        {s?.name || id}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>

          {/* TAB 1: OWNER DASHBOARD & 10-STEP DYNAMIC CHECKLIST */}
          {portalTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-xs text-slate-400 block">تکمیل راه‌اندازی واقعی</span>
                  <span className="text-xl font-extrabold text-emerald-400">{completionPct}٪</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {completedStepsCount} از {onboardingChecklist.length} مرحله
                  </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-xs text-slate-400 block">وضعیت مالکیت</span>
                  <span className="text-sm font-bold text-white block mt-1">
                    {activeOwnedSalonId ? 'تایید شده (رسمی)' : 'در انتظار ثبت یا تایید'}
                  </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-xs text-slate-400 block">عکس‌های در انتظار / تاییدشده</span>
                  <span className="text-sm font-bold text-cyan-300 block mt-1">
                    {ownedSalonPhotos.filter((p) => p.approvalStatus === 'DEMO' || p.approvalStatus === 'PENDING_APPROVAL').length}{' '}
                    در انتظار • {officialApprovedPhotos.length} رسمی
                  </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-xs text-slate-400 block">وضعیت اشتراک</span>
                  <span className="text-sm font-bold text-amber-300 block mt-1">
                    {subscription.planId} ({subscription.status})
                  </span>
                </div>
              </div>

              {/* Real data summary */}
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>خدمات فعال: <strong className="text-white">{services.filter((s) => s.isActive).length}</strong></div>
                <div>پرسنل فعال: <strong className="text-white">{staff.filter((s) => s.isActive).length}</strong></div>
                <div>کل نوبت‌ها: <strong className="text-white">{appointments.length}</strong></div>
                <div>مشتریان واقعی سالن: <strong className="text-white">{customers.filter((c) => !c.isArchived).length}</strong></div>
              </div>

              {/* 10-Step Dynamic Onboarding Checklist (Script 14) */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                <h3 className="text-sm font-bold text-white">چک‌لیست ۱۰ مرحله‌ای آماده‌سازی سالن (محاسبه مستقیم از داده‌های واقعی)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  {onboardingChecklist.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                        item.completed
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      {item.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className={`font-bold ${item.completed ? 'text-emerald-200' : 'text-slate-300'}`}>
                          {item.labelFa}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{item.detailFa}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SALON CLAIM WORKFLOW */}
          {portalTab === 'claims' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleSubmitClaim} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
                <h3 className="text-sm font-bold text-white">ثبت درخواست مالکیت سالن از دایرکتوری</h3>
                <p className="text-slate-400">
                  انتخاب سالن به هیچ وجه دسترسی خودکار مالکیت ایجاد نمی‌کند و پس از بررسی مدارک تایید خواهد شد.
                </p>

                {claimMessage && (
                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200">
                    {claimMessage}
                  </div>
                )}

                <div>
                  <label className="block text-slate-300 mb-1">جستجو و انتخاب سالن در دایرکتوری تهران</label>
                  <input
                    type="text"
                    placeholder="فیلتر نام سالن..."
                    value={claimSearch}
                    onChange={(e) => setClaimSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white mb-2"
                  />
                  <select
                    value={selectedClaimSalonId}
                    onChange={(e) => setSelectedClaimSalonId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    {directorySalons
                      .filter((s) => !claimSearch.trim() || s.name.toLowerCase().includes(claimSearch.toLowerCase()))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.district} - {s.verificationStatus})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="نام و سمت درخواست‌کننده *"
                    value={claimForm.contactPerson}
                    onChange={(e) => setClaimForm({ ...claimForm, contactPerson: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                  <input
                    required
                    placeholder="شماره تماس مستقیم مالک *"
                    value={claimForm.phoneNumber}
                    onChange={(e) => setClaimForm({ ...claimForm, phoneNumber: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">روش احراز مالکیت</label>
                  <select
                    value={claimForm.verificationMethod}
                    onChange={(e) => setClaimForm({ ...claimForm, verificationMethod: e.target.value as VerificationMethod })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="DOCUMENT_UPLOAD">ارسال شناسه جواز کسب / پروانه</option>
                    <option value="PHONE_CALL">تایید تلفنی با شماره ثابت سالن</option>
                    <option value="INSTAGRAM_BIO_CODE">قرار دادن کد تایید در بیو اینستاگرام</option>
                    <option value="IN_PERSON_VISITOR">تاییدیه ویزیتور میدانی فیس‌کارت</option>
                  </select>
                </div>

                <input
                  required
                  placeholder="شماره جواز کسب / کد مرجع احراز هویت *"
                  value={claimForm.evidenceReference}
                  onChange={(e) => setClaimForm({ ...claimForm, evidenceReference: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />

                <textarea
                  rows={2}
                  placeholder="توضیحات تکمیلی برای تیم بررسی..."
                  value={claimForm.verificationNotes}
                  onChange={(e) => setClaimForm({ ...claimForm, verificationNotes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />

                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                  ارسال درخواست مالکیت (وضعیت: Pending)
                </button>
              </form>

              {/* Claims Status List + Review Workflow Simulator */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
                <h3 className="text-sm font-bold text-white">وضعیت درخواست‌های مالکیت و جریان بررسی</h3>
                {claims.length === 0 ? (
                  <p className="text-slate-500 py-8 text-center">هنوز درخواست مالکیتی ثبت نشده است.</p>
                ) : (
                  <div className="space-y-3 max-h-[460px] overflow-y-auto">
                    {claims.map((c) => (
                      <div key={c.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{c.salonName}</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                            {c.status}
                          </span>
                        </div>
                        <div className="text-slate-400">
                          متقاضی: {c.contactPerson} • روش: {c.verificationMethod} • مرجع: {c.evidenceReference}
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800">
                          <span className="text-[10px] text-slate-500 w-full">تغییر وضعیت بررسی (شبیه‌ساز پنل ادمین احراز هویت):</span>
                          {(['UNDER_REVIEW', 'ADDITIONAL_INFO_REQUIRED', 'APPROVED', 'REJECTED'] as ClaimStatus[]).map((st) => (
                            <button
                              key={st}
                              onClick={() => handleAdminTransitionClaim(c.id, st)}
                              className={`px-2 py-1 rounded text-[10px] font-bold ${
                                st === 'APPROVED'
                                  ? 'bg-emerald-600 text-white'
                                  : st === 'REJECTED'
                                  ? 'bg-rose-600/80 text-white'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: OFFICIAL SALON PROFILE REVIEW & AUDIT LOG */}
          {portalTab === 'profile' && (
            <div className="space-y-4">
              {!effectiveProfile ? (
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center text-xs text-slate-400">
                  برای ویرایش پروفایل رسمی، ابتدا باید مالکیت سالن در تب «ثبت و پیگیری مالکیت» تایید (APPROVED) شود.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form onSubmit={handleSaveOfficialProfile} className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <h3 className="text-sm font-bold text-white">ویرایش پروفایل رسمی سالن (فضای مجزا از دایرکتوری عمومی)</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        منبع حفظ‌شده: {effectiveProfile.dataSourcePreserved}
                      </span>
                    </div>

                    {profileSaveMsg && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                        {profileSaveMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={effectiveProfile.name}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, name: e.target.value })}
                        placeholder="نام سالن"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                      <select
                        value={effectiveProfile.category}
                        onChange={(e) =>
                          setProfileDraft({ ...effectiveProfile, category: e.target.value as 'MEN' | 'WOMEN' | 'UNISEX' })
                        }
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="WOMEN">بانوان</option>
                        <option value="MEN">آقایان</option>
                        <option value="UNISEX">یونیسکس</option>
                      </select>
                      <input
                        value={effectiveProfile.phoneNumber}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, phoneNumber: e.target.value })}
                        placeholder="شماره تماس"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                      />
                      <input
                        value={effectiveProfile.email}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, email: e.target.value })}
                        placeholder="ایمیل"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                      />
                      <input
                        value={effectiveProfile.website}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, website: e.target.value })}
                        placeholder="وب‌سایت"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                      />
                      <input
                        value={effectiveProfile.instagramHandle}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, instagramHandle: e.target.value })}
                        placeholder="اینستاگرام"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                      />
                      <input
                        type="time"
                        value={effectiveProfile.openTime}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, openTime: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                      <input
                        type="time"
                        value={effectiveProfile.closeTime}
                        onChange={(e) => setProfileDraft({ ...effectiveProfile, closeTime: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>

                    <input
                      value={effectiveProfile.address}
                      onChange={(e) => setProfileDraft({ ...effectiveProfile, address: e.target.value })}
                      placeholder="نشانی کامل"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                    />

                    <textarea
                      rows={3}
                      value={effectiveProfile.description}
                      onChange={(e) => setProfileDraft({ ...effectiveProfile, description: e.target.value })}
                      placeholder="معرفی رسمی سالن"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                    />

                    <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                      ذخیره در پروفایل رسمی و ثبت ممیزی
                    </button>
                  </form>

                  {/* Audit Log */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
                    <h3 className="text-sm font-bold text-white">تاریخچه تغییرات (Audit Log)</h3>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                      {auditLogs.slice(0, 20).map((log) => (
                        <div key={log.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                          <div className="flex justify-between text-[10px] text-cyan-400 font-bold">
                            <span>{log.domain} • {log.action}</span>
                            <span>{new Date(log.timestamp).toLocaleTimeString('fa-IR')}</span>
                          </div>
                          {log.field && <div className="text-slate-300 mt-0.5">فیلد: {log.field}</div>}
                          {log.newValue && <div className="text-slate-400 truncate">مقدار: {log.newValue}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PHOTOGRAPH APPROVAL WORKFLOW */}
          {portalTab === 'photos' && (
            <div className="space-y-4">
              {!activeOwnedSalonId ? (
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center text-xs text-slate-400">
                  برای بررسی و تایید عکس‌های سالن، ابتدا مالکیت سالن باید تایید شده باشد.
                </div>
              ) : (
                <>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <h3 className="text-sm font-bold text-white">مرکز تایید تصاویر سالن توسط مالک</h3>
                      <p className="text-slate-400">
                        فقط تصاویر تاییدشده (OFFICIAL / APPROVED) وارد گالری رسمی می‌شوند؛ عکس‌های دمو هرگز خودکار منتشر نمی‌شوند.
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-300 font-bold">
                      تاییدشده رسمی: {officialApprovedPhotos.length} از {ownedSalonPhotos.length}
                    </span>
                  </div>

                  {photoErrorMsg && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                      {photoErrorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {ownedSalonPhotos.map((photo) => (
                      <div key={photo.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between text-xs">
                        <div className="relative aspect-video bg-slate-950">
                          <img src={photo.uri} alt={photo.caption} className="w-full h-full object-cover" />
                          <span
                            className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                              photo.approvalStatus === 'OFFICIAL' || photo.approvalStatus === 'APPROVED'
                                ? 'bg-emerald-600 text-white'
                                : photo.approvalStatus === 'REJECTED'
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-500 text-slate-950'
                            }`}
                          >
                            {photo.approvalStatus}
                          </span>
                          {photo.isMainCover && (
                            <span className="absolute top-2 right-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Star className="w-3 h-3 fill-white" />
                              کاور رسمی
                            </span>
                          )}
                        </div>

                        <div className="p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <select
                              value={photo.category}
                              onChange={(e) =>
                                handlePhotoAction(() =>
                                  OwnerPortalService.updatePhotoMetadata(currentOwner.id, activeOwnedSalonId, photo.id, {
                                    category: e.target.value as SalonPhotoCategory,
                                  })
                                )
                              }
                              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-200"
                            >
                              <option value="EXTERIOR">نمای بیرونی</option>
                              <option value="RECEPTION">پذیرش</option>
                              <option value="SERVICE_AREA">استیشن خدمات</option>
                              <option value="DECORATION">دکوراسیون</option>
                              <option value="INTERIOR">فضای داخلی</option>
                              <option value="OTHER">سایر</option>
                            </select>
                            <span className="text-[10px] text-slate-500">{new Date(photo.date).toLocaleDateString('fa-IR')}</span>
                          </div>

                          {editingCaptionId === photo.id ? (
                            <div className="space-y-1.5">
                              <input
                                value={captionDraft}
                                onChange={(e) => setCaptionDraft(e.target.value)}
                                placeholder="توضیح جدید..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white"
                              />
                              <input
                                value={replaceUriDraft}
                                onChange={(e) => setReplaceUriDraft(e.target.value)}
                                placeholder="جایگزینی آدرس تصویر (اختیاری)"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white font-mono"
                              />
                              <button
                                onClick={() => {
                                  handlePhotoAction(() =>
                                    OwnerPortalService.updatePhotoMetadata(currentOwner.id, activeOwnedSalonId, photo.id, {
                                      caption: captionDraft,
                                      uri: replaceUriDraft.trim() || undefined,
                                    })
                                  );
                                  setEditingCaptionId(null);
                                }}
                                className="px-2.5 py-1 rounded bg-cyan-600 text-white text-[11px] font-bold"
                              >
                                ذخیره ویرایش
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-slate-200 line-clamp-1">{photo.caption || 'بدون شرح'}</p>
                              <button
                                onClick={() => {
                                  setEditingCaptionId(photo.id);
                                  setCaptionDraft(photo.caption || '');
                                  setReplaceUriDraft('');
                                }}
                                className="text-cyan-400 hover:text-cyan-300"
                                title="ویرایش متن یا جایگزینی عکس"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          <input
                            placeholder="دلیل رد (در صورت رد کردن)"
                            value={rejectReasonInput[photo.id] || ''}
                            onChange={(e) => setRejectReasonInput({ ...rejectReasonInput, [photo.id]: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-300"
                          />

                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            <button
                              onClick={() =>
                                handlePhotoAction(() =>
                                  OwnerPortalService.approvePhoto(currentOwner.id, activeOwnedSalonId, photo.id)
                                )
                              }
                              className="py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تایید رسمی</span>
                            </button>
                            <button
                              onClick={() =>
                                handlePhotoAction(() =>
                                  OwnerPortalService.rejectPhoto(
                                    currentOwner.id,
                                    activeOwnedSalonId,
                                    photo.id,
                                    rejectReasonInput[photo.id] || 'عدم تایید توسط مالک'
                                  )
                                )
                              }
                              className="py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-bold flex items-center justify-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>رد کردن</span>
                            </button>
                            <button
                              onClick={() =>
                                handlePhotoAction(() =>
                                  OwnerPortalService.setOfficialMainCover(currentOwner.id, activeOwnedSalonId, photo.id)
                                )
                              }
                              className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium"
                            >
                              انتخاب به عنوان کاور
                            </button>
                            <button
                              onClick={() =>
                                handlePhotoAction(() =>
                                  OwnerPortalService.deletePhotoAsOwner(currentOwner.id, activeOwnedSalonId, photo.id)
                                )
                              }
                              className="py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-400 flex items-center justify-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 5: COMMERCIAL PLANS, SUBSCRIPTIONS & USAGE LIMITS (SCRIPT 14) */}
          {portalTab === 'plans' && (
            <div className="space-y-5 text-xs">
              {/* Current Subscription Banner */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">وضعیت اشتراک تجاری و مصرف منابع ({targetSubSalonId})</h3>
                    <p className="text-slate-400 mt-0.5">
                      درگاه پرداخت: {paymentProviderStatus.isConfigured ? paymentProviderStatus.providerName : 'متصل نیست (حالت دمو / در انتظار پرداخت)'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      پلن: {subscription.planId} | وضعیت: {subscription.status}
                    </span>
                    <button
                      onClick={() => {
                        const next = subscription.status === 'EXPIRED' ? 'TRIAL' : 'EXPIRED';
                        SubscriptionService.setSubscriptionStatusAdministrative({
                          salonId: targetSubSalonId,
                          status: next,
                          reason: 'تست رفتار انقضا و حفظ داده‌ها',
                        });
                        setSubTick((t) => t + 1);
                        refreshData();
                      }}
                      className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 hover:text-white flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{subscription.status === 'EXPIRED' ? 'بازگشت به آزمایشی' : 'تست وضعیت منقضی'}</span>
                    </button>
                  </div>
                </div>

                {subscription.status === 'EXPIRED' && (
                  <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <strong>اشتراک منقضی شده است (سیاست حفظ کامل داده‌ها: {subscription.expirationPolicy})</strong>
                      <p className="text-[11px] text-rose-200/80 mt-0.5">
                        تمام اطلاعات مشتریان، نوبت‌ها و عکس‌های شما کاملاً محفوظ مانده‌اند. می‌توانید بکاپ JSON دریافت کنید یا اشتراک را تمدید نمایید.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportBackup(), null, 2));
                        const a = document.createElement('a');
                        a.href = dataStr;
                        a.download = `FaceCard_Expired_Safe_Export.json`;
                        a.click();
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-300 font-bold flex items-center gap-1.5 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>خروجی امن داده‌ها</span>
                    </button>
                  </div>
                )}

                {subFeedback && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
                    {subFeedback}
                  </div>
                )}

                {/* Usage Limits */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {(['STAFF', 'APPOINTMENTS', 'PHOTOS', 'GALLERY'] as const).map((resKey) => {
                    const chk = SubscriptionService.checkUsageLimit(targetSubSalonId, resKey);
                    return (
                      <div key={resKey} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>{resKey}</span>
                          <span className={chk.nearLimit ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                            {chk.current} / {chk.max}
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${chk.allowed ? (chk.nearLimit ? 'bg-amber-500' : 'bg-emerald-500') : 'bg-rose-500'}`}
                            style={{ width: `${Math.min(100, Math.round((chk.current / Math.max(1, chk.max)) * 100))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Configurable Plan Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`bg-slate-900 border rounded-2xl p-4 flex flex-col justify-between space-y-4 ${
                      subscription.planId === plan.id ? 'border-emerald-500 ring-1 ring-emerald-500/40' : 'border-slate-800'
                    }`}
                  >
                    <div className="space-y-2">
                      <h4 className="font-bold text-sm text-white">{plan.nameFa}</h4>
                      <div className="text-lg font-extrabold text-cyan-400">
                        {plan.monthlyPriceTomans === 0
                          ? 'رایگان (۱۴ روز)'
                          : `${plan.monthlyPriceTomans.toLocaleString('fa-IR')} تومان / ماه`}
                      </div>
                      <ul className="space-y-1 text-[11px] text-slate-300 pt-2 border-t border-slate-800">
                        <li>• حداکثر پرسنل: {plan.maxStaff} نفر</li>
                        <li>• نوبت ماهانه: {plan.maxMonthlyAppointments} عدد</li>
                        <li>• ظرفیت تصویر: {plan.maxPhotos} فایل</li>
                        <li>• گالری رسمی: {plan.maxGalleryImages} تصویر</li>
                        <li>• قابلیت‌های فعال: {plan.enabledFeatures.length} ماژول</li>
                      </ul>
                    </div>

                    <button
                      onClick={() => handleRequestPlan(plan)}
                      className="w-full py-2 rounded-xl bg-slate-800 hover:bg-cyan-600 text-white font-bold transition"
                    >
                      {plan.monthlyPriceTomans === 0
                        ? 'انتخاب دموی رایگان'
                        : 'ثبت درخواست ارتقا / تمدید (Pending)'}
                    </button>
                  </div>
                ))}
              </div>

              {/* Payment Intents History */}
              {paymentIntents.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <h4 className="font-bold text-white">سوابق درخواست‌های پرداخت (بدون ذخیره کارت بانکی و بدون تراکنش جعلی)</h4>
                  {paymentIntents.map((pi) => (
                    <div key={pi.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
                      <span>پلن درخواستی: {pi.requestedPlanId} • مبلغ: {pi.amountTomans.toLocaleString('fa-IR')} تومان</span>
                      <span className="text-amber-300 font-bold">{pi.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: FACECARD ADMIN PLATFORM OVERVIEW (No private customer records, no simulated revenue) */}
          {portalTab === 'admin' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-slate-400 block">سالن‌های ثبت‌شده در دایرکتوری</span>
                  <span className="text-xl font-bold text-white">{adminOverview.registeredSalonsCount}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-slate-400 block">سالن‌های تاییدشده (Verified)</span>
                  <span className="text-xl font-bold text-emerald-400">{adminOverview.verifiedSalonsCount}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-slate-400 block">فعال‌سازی‌های در انتظار</span>
                  <span className="text-xl font-bold text-amber-400">{adminOverview.pendingActivationsCount}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                  <span className="text-slate-400 block">درآمد تاییدشده درگاه پرداخت</span>
                  <span className="text-sm font-bold text-cyan-300 block mt-1">
                    {adminOverview.verifiedPaymentRevenueTomans.toLocaleString('fa-IR')} تومان
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {adminOverview.isPaymentProviderConnected ? 'درگاه متصل است' : 'درگاه واقعی متصل نیست'}
                  </span>
                </div>
              </div>

              {/* Configurable Plan Editor */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">پیکربندی پویا قیمت و محدودیت پلن‌ها (Admin Config)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {plans.map((p) => (
                    <div key={p.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">{p.nameFa}</div>
                        <div className="text-[11px] text-slate-400">پرسنل مجاز: {p.maxStaff} • نوبت: {p.maxMonthlyAppointments}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={p.monthlyPriceTomans}
                          onChange={(e) => {
                            const updated = { ...p, monthlyPriceTomans: Number(e.target.value) };
                            SubscriptionService.updatePlanConfig(updated);
                            setPlans(SubscriptionService.getPlans());
                          }}
                          className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-amber-300 font-mono"
                        />
                        <span className="text-[10px] text-slate-500">تومان</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
