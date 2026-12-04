import {
  CommercialPlan,
  FeatureKey,
  OnboardingChecklistItem,
  PaymentIntentRecord,
  PlanId,
  SalonSubscription,
  SubscriptionStatus,
} from '../types';
import { FaceCardStorageEngine } from './storage';
import { OwnerPortalService } from './ownerPortalService';

const SUBSCRIPTION_KEYS = {
  PLANS: 'facecard_commercial_plans_v5',
  SUBSCRIPTIONS: 'facecard_salon_subscriptions_v5',
  PAYMENT_INTENTS: 'facecard_payment_intents_v5',
};

const DEFAULT_PLANS: CommercialPlan[] = [
  {
    id: 'FREE_DEMO',
    nameEn: 'Free Demo',
    nameFa: 'دموی رایگان آزمایشی',
    monthlyPriceTomans: 0,
    durationDays: 14,
    maxStaff: 5,
    maxMonthlyAppointments: 40,
    maxPhotos: 10,
    maxGalleryImages: 5,
    enabledFeatures: ['APPOINTMENT_CONFLICT', 'STAFF_MANAGEMENT', 'CUSTOMER_RETURN', 'DATA_EXPORT'],
    reportingLevel: 'BASIC',
    supportLevel: 'راهنمای درون‌برنامه‌ای',
    isConfigurable: true,
  },
  {
    id: 'BASIC',
    nameEn: 'Basic',
    nameFa: 'پکیج پایه (Basic)',
    monthlyPriceTomans: 490000,
    durationDays: 30,
    maxStaff: 4,
    maxMonthlyAppointments: 200,
    maxPhotos: 15,
    maxGalleryImages: 10,
    enabledFeatures: [
      'APPOINTMENT_CONFLICT',
      'STAFF_MANAGEMENT',
      'OFFICIAL_GALLERY',
      'DATA_EXPORT',
    ],
    reportingLevel: 'BASIC',
    supportLevel: 'پشتیبانی تیکت اداری',
    isConfigurable: true,
  },
  {
    id: 'PROFESSIONAL',
    nameEn: 'Professional',
    nameFa: 'پکیج حرفه‌ای (Professional)',
    monthlyPriceTomans: 980000,
    durationDays: 30,
    maxStaff: 12,
    maxMonthlyAppointments: 1000,
    maxPhotos: 60,
    maxGalleryImages: 40,
    enabledFeatures: [
      'APPOINTMENT_CONFLICT',
      'STAFF_MANAGEMENT',
      'CUSTOMER_RETURN',
      'OFFICIAL_GALLERY',
      'DATA_EXPORT',
      'UNLIMITED_REPORTS',
    ],
    reportingLevel: 'STANDARD',
    supportLevel: 'پشتیبانی تلفنی و واتساپ',
    isConfigurable: true,
  },
  {
    id: 'PREMIUM',
    nameEn: 'Premium',
    nameFa: 'پکیج ویژه (Premium VIP)',
    monthlyPriceTomans: 1850000,
    durationDays: 30,
    maxStaff: 50,
    maxMonthlyAppointments: 10000,
    maxPhotos: 250,
    maxGalleryImages: 150,
    enabledFeatures: [
      'APPOINTMENT_CONFLICT',
      'STAFF_MANAGEMENT',
      'CUSTOMER_RETURN',
      'BRIDAL_TRYON',
      'PERFECT_SKIN_HAIR',
      'OFFICIAL_GALLERY',
      'DATA_EXPORT',
      'UNLIMITED_REPORTS',
    ],
    reportingLevel: 'ADVANCED',
    supportLevel: 'پشتیبانی اختصاصی VIP در محل',
    isConfigurable: true,
  },
];

// --- Provider-Independent Payment Interface ---
export interface PaymentProviderAdapter {
  readonly providerName: string;
  readonly isConfigured: boolean;
  initiatePlanPayment(params: {
    salonId: string;
    ownerId: string;
    plan: CommercialPlan;
  }): PaymentIntentRecord;
  verifyProviderCallback(
    intentId: string,
    providerProof: { verifiedByGateway: boolean; gatewaySignature?: string }
  ): { verified: boolean; reason: string };
}

export class LocalUnconfiguredPaymentAdapter implements PaymentProviderAdapter {
  readonly providerName = 'LOCAL_UNCONFIGURED_GATEWAY';
  readonly isConfigured = false;

  initiatePlanPayment(params: {
    salonId: string;
    ownerId: string;
    plan: CommercialPlan;
  }): PaymentIntentRecord {
    // NEVER stores raw card info, NEVER generates fake transaction IDs, NEVER marks paid!
    return {
      id: `payreq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      salonId: params.salonId,
      ownerId: params.ownerId,
      requestedPlanId: params.plan.id,
      amountTomans: params.plan.monthlyPriceTomans,
      providerName: this.providerName,
      status: params.plan.monthlyPriceTomans === 0 ? 'UNCONFIGURED_LOCAL' : 'PAYMENT_PENDING',
      note:
        params.plan.monthlyPriceTomans === 0
          ? 'پلن رایگان دموی آزمایشی — بدون نیاز به درگاه پرداخت.'
          : 'درگاه پرداخت بانکی متصل نیست. وضعیت درخواست در حالت «در انتظار پرداخت / بررسی» ثبت شد.',
      createdAtTimestamp: Date.now(),
    };
  }

  verifyProviderCallback(
    _intentId: string,
    providerProof: { verifiedByGateway: boolean; gatewaySignature?: string }
  ): { verified: boolean; reason: string } {
    if (!this.isConfigured || !providerProof.verifiedByGateway || !providerProof.gatewaySignature) {
      return {
        verified: false,
        reason:
          'درگاه پرداخت واقعی پیکربندی نشده یا امضای تایید سرور بانک موجود نیست. اشتراک به صورت خودکار فعال نمی‌شود.',
      };
    }
    return { verified: true, reason: 'تاییدیه معتبر از سرور درگاه پرداخت دریافت شد.' };
  }
}

export class SubscriptionService {
  private static paymentAdapter: PaymentProviderAdapter = new LocalUnconfiguredPaymentAdapter();

  static getPaymentProviderStatus(): { providerName: string; isConfigured: boolean } {
    return {
      providerName: this.paymentAdapter.providerName,
      isConfigured: this.paymentAdapter.isConfigured,
    };
  }

  // --- Configurable Plans ---
  static getPlans(): CommercialPlan[] {
    try {
      const raw = localStorage.getItem(SUBSCRIPTION_KEYS.PLANS);
      if (!raw) {
        localStorage.setItem(SUBSCRIPTION_KEYS.PLANS, JSON.stringify(DEFAULT_PLANS));
        return DEFAULT_PLANS;
      }
      return JSON.parse(raw);
    } catch {
      return DEFAULT_PLANS;
    }
  }

  static updatePlanConfig(updatedPlan: CommercialPlan, actorName = 'مدیر سیستم فیس‌کارت'): void {
    const plans = this.getPlans();
    const idx = plans.findIndex((p) => p.id === updatedPlan.id);
    if (idx !== -1) {
      plans[idx] = updatedPlan;
      localStorage.setItem(SUBSCRIPTION_KEYS.PLANS, JSON.stringify(plans));
      OwnerPortalService.recordAudit({
        salonId: 'PLATFORM_PLANS',
        actorOwnerId: 'ADMIN',
        actorName,
        domain: 'ADMIN',
        action: 'UPDATE_PLAN_CONFIG',
        field: updatedPlan.id,
        newValue: `${updatedPlan.monthlyPriceTomans} Toman | Staff:${updatedPlan.maxStaff}`,
      });
    }
  }

  // --- Subscriptions ---
  static getAllSubscriptions(): SalonSubscription[] {
    try {
      const raw = localStorage.getItem(SUBSCRIPTION_KEYS.SUBSCRIPTIONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private static saveAllSubscriptions(list: SalonSubscription[]): void {
    localStorage.setItem(SUBSCRIPTION_KEYS.SUBSCRIPTIONS, JSON.stringify(list));
  }

  static getSalonSubscription(salonId: string): SalonSubscription {
    const all = this.getAllSubscriptions();
    const existing = all.find((s) => s.salonId === salonId);
    const liveCounters = this.computeLiveUsageCounters(salonId);

    if (existing) {
      // Auto-detect clock expiration without deleting any salon data!
      if (
        (existing.status === 'ACTIVE' || existing.status === 'TRIAL') &&
        Date.now() > existing.expirationDate
      ) {
        existing.status = 'EXPIRED';
        existing.lastUpdatedTimestamp = Date.now();
        this.saveAllSubscriptions(all);
      }
      existing.usageCounters = liveCounters;
      return existing;
    }

    const demoPlan = this.getPlans().find((p) => p.id === 'FREE_DEMO') || DEFAULT_PLANS[0];
    const now = Date.now();
    const initial: SalonSubscription = {
      id: `sub_${salonId}`,
      salonId,
      planId: demoPlan.id,
      status: 'TRIAL',
      startDate: now,
      expirationDate: now + demoPlan.durationDays * 86400000,
      enabledFeatures: demoPlan.enabledFeatures,
      usageCounters: liveCounters,
      lastUpdatedTimestamp: now,
      expirationPolicy: 'READ_ONLY_WITH_EXPORT',
    };
    all.unshift(initial);
    this.saveAllSubscriptions(all);
    return initial;
  }

  static computeLiveUsageCounters(salonId: string) {
    const staffCount = FaceCardStorageEngine.getStaff().filter((s) => s.isActive).length;
    const thirtyDaysAgo = Date.now() - 30 * 86400000;
    const monthlyAppointmentsCount = FaceCardStorageEngine.getAppointments().filter(
      (a) => a.startTimeTimestamp >= thirtyDaysAgo && a.status !== 'CANCELLED'
    ).length;
    const photos = FaceCardStorageEngine.getSalonPhotos(salonId);
    const galleryCount = photos.filter(
      (p) => p.approvalStatus === 'APPROVED' || p.approvalStatus === 'OFFICIAL'
    ).length;
    return {
      staffCount,
      monthlyAppointmentsCount,
      photosCount: photos.length,
      galleryCount,
    };
  }

  // --- Centralized Entitlements & Usage Limits (Single Source of Truth) ---
  static checkFeatureAccess(
    salonId: string,
    feature: FeatureKey
  ): { allowed: boolean; reason?: string; status: SubscriptionStatus; planId: PlanId } {
    const sub = this.getSalonSubscription(salonId);
    const plan = this.getPlans().find((p) => p.id === sub.planId);

    // Data export is ALWAYS preserved even when expired!
    if (feature === 'DATA_EXPORT') {
      return { allowed: true, status: sub.status, planId: sub.planId };
    }

    if (sub.status === 'EXPIRED' || sub.status === 'SUSPENDED' || sub.status === 'CANCELLED') {
      return {
        allowed: false,
        status: sub.status,
        planId: sub.planId,
        reason: `اشتراک سالن در وضعیت «${sub.status}» است. اطلاعات شما محفوظ است، اما برای ثبت یا استفاده از این قابلیت نیاز به تمدید اشتراک دارید.`,
      };
    }

    const allowedFeatures = plan ? plan.enabledFeatures : sub.enabledFeatures;
    if (!allowedFeatures.includes(feature)) {
      return {
        allowed: false,
        status: sub.status,
        planId: sub.planId,
        reason: `قابلیت (${feature}) در پلن فعلی (${plan?.nameFa || sub.planId}) فعال نیست. برای دسترسی، پلن را ارتقا دهید.`,
      };
    }

    return { allowed: true, status: sub.status, planId: sub.planId };
  }

  static checkUsageLimit(
    salonId: string,
    resource: 'STAFF' | 'APPOINTMENTS' | 'PHOTOS' | 'GALLERY'
  ): {
    allowed: boolean;
    current: number;
    max: number;
    nearLimit: boolean;
    message?: string;
  } {
    const sub = this.getSalonSubscription(salonId);
    const plan = this.getPlans().find((p) => p.id === sub.planId) || DEFAULT_PLANS[0];
    const counters = this.computeLiveUsageCounters(salonId);

    const map = {
      STAFF: { current: counters.staffCount, max: plan.maxStaff, label: 'تعداد پرسنل فعال' },
      APPOINTMENTS: {
        current: counters.monthlyAppointmentsCount,
        max: plan.maxMonthlyAppointments,
        label: 'نوبت‌های ماهانه',
      },
      PHOTOS: { current: counters.photosCount, max: plan.maxPhotos, label: 'ظرفیت ثبت تصاویر' },
      GALLERY: {
        current: counters.galleryCount,
        max: plan.maxGalleryImages,
        label: 'تعداد تصاویر گالری رسمی',
      },
    };

    const { current, max, label } = map[resource];
    const nearLimit = max > 0 && current >= Math.floor(max * 0.8);

    if (sub.status === 'EXPIRED' || sub.status === 'SUSPENDED' || sub.status === 'CANCELLED') {
      return {
        allowed: false,
        current,
        max,
        nearLimit: true,
        message: `اشتراک منقضی/غیرفعال است؛ ثبت رکورد جدید در «${label}» مسدود و داده‌های قبلی حفظ شده‌اند.`,
      };
    }

    if (current >= max) {
      return {
        allowed: false,
        current,
        max,
        nearLimit: true,
        message: `سقف مجاز «${label}» در پلن ${plan.nameFa} (${max} مورد) تکمیل شده است.`,
      };
    }

    return {
      allowed: true,
      current,
      max,
      nearLimit,
      message: nearLimit ? `هشدار: به سقف مجاز ${label} (${current}/${max}) نزدیک شده‌اید.` : undefined,
    };
  }

  // --- Lifecycle & Payment Intent ---
  static getPaymentIntents(salonId?: string): PaymentIntentRecord[] {
    try {
      const raw = localStorage.getItem(SUBSCRIPTION_KEYS.PAYMENT_INTENTS);
      const list: PaymentIntentRecord[] = raw ? JSON.parse(raw) : [];
      return salonId ? list.filter((i) => i.salonId === salonId) : list;
    } catch {
      return [];
    }
  }

  /**
   * Requests a plan change or renewal.
   * NEVER marks paid subscription as ACTIVE on click when no payment gateway is connected!
   */
  static requestPlanChange(params: {
    salonId: string;
    ownerId: string;
    targetPlanId: PlanId;
  }): { subscription: SalonSubscription; paymentIntent: PaymentIntentRecord } {
    OwnerPortalService.assertOwnerAuthorizedForSalon(params.ownerId, params.salonId);

    const plan = this.getPlans().find((p) => p.id === params.targetPlanId);
    if (!plan) throw new Error('PLAN_NOT_FOUND');

    const intent = this.paymentAdapter.initiatePlanPayment({
      salonId: params.salonId,
      ownerId: params.ownerId,
      plan,
    });

    const intents = this.getPaymentIntents();
    intents.unshift(intent);
    localStorage.setItem(SUBSCRIPTION_KEYS.PAYMENT_INTENTS, JSON.stringify(intents));

    const all = this.getAllSubscriptions();
    const sub = this.getSalonSubscription(params.salonId);
    const idx = all.findIndex((s) => s.salonId === params.salonId);

    const nextSub: SalonSubscription = {
      ...sub,
      pendingPlanId: plan.id,
      status: plan.monthlyPriceTomans === 0 ? 'TRIAL' : 'PAYMENT_PENDING',
      planId: plan.monthlyPriceTomans === 0 ? plan.id : sub.planId,
      enabledFeatures: plan.monthlyPriceTomans === 0 ? plan.enabledFeatures : sub.enabledFeatures,
      lastUpdatedTimestamp: Date.now(),
    };

    if (idx !== -1) all[idx] = nextSub;
    else all.unshift(nextSub);
    this.saveAllSubscriptions(all);

    OwnerPortalService.recordAudit({
      salonId: params.salonId,
      actorOwnerId: params.ownerId,
      actorName: 'مالک سالن',
      domain: 'SUBSCRIPTION',
      action: 'REQUEST_PLAN_CHANGE',
      oldValue: sub.planId,
      newValue: `${plan.id} (${nextSub.status})`,
    });

    return { subscription: nextSub, paymentIntent: intent };
  }

  static setSubscriptionStatusAdministrative(params: {
    salonId: string;
    status: SubscriptionStatus;
    planId?: PlanId;
    actorName?: string;
    reason: string;
    verifiedProviderProof?: { verifiedByGateway: boolean; gatewaySignature?: string };
  }): { success: boolean; subscription?: SalonSubscription; error?: string } {
    if (params.status === 'ACTIVE' && params.verifiedProviderProof) {
      const check = this.paymentAdapter.verifyProviderCallback('manual', params.verifiedProviderProof);
      if (!check.verified) {
        return { success: false, error: check.reason };
      }
    }

    const all = this.getAllSubscriptions();
    const current = this.getSalonSubscription(params.salonId);
    const targetPlanId = params.planId || current.pendingPlanId || current.planId;
    const plan = this.getPlans().find((p) => p.id === targetPlanId) || DEFAULT_PLANS[0];

    const updated: SalonSubscription = {
      ...current,
      planId: plan.id,
      pendingPlanId: params.status === 'ACTIVE' ? undefined : current.pendingPlanId,
      status: params.status,
      enabledFeatures: plan.enabledFeatures,
      startDate: params.status === 'ACTIVE' ? Date.now() : current.startDate,
      expirationDate:
        params.status === 'EXPIRED'
          ? Date.now() - 3600000
          : params.status === 'ACTIVE'
          ? Date.now() + plan.durationDays * 86400000
          : current.expirationDate,
      lastUpdatedTimestamp: Date.now(),
    };

    const idx = all.findIndex((s) => s.salonId === params.salonId);
    if (idx !== -1) all[idx] = updated;
    else all.unshift(updated);
    this.saveAllSubscriptions(all);

    OwnerPortalService.recordAudit({
      salonId: params.salonId,
      actorOwnerId: 'ADMIN',
      actorName: params.actorName || 'مدیریت اشتراک',
      domain: 'SUBSCRIPTION',
      action: 'SET_SUBSCRIPTION_STATUS',
      oldValue: current.status,
      newValue: `${updated.status} | ${params.reason}`,
    });

    return { success: true, subscription: updated };
  }

  // --- Dynamic 10-Step Salon Onboarding Checklist (Strictly Computed from Real Data) ---
  static computeOnboardingChecklist(ownerId: string | null, salonId: string | null): OnboardingChecklistItem[] {
    const owner = ownerId ? OwnerPortalService.getAccounts().find((a) => a.id === ownerId) : null;
    const isVerified = !!(owner && salonId && owner.verifiedSalonIds.includes(salonId));
    const officialProfile =
      isVerified && ownerId && salonId
        ? OwnerPortalService.getOfficialProfileForOwner(ownerId, salonId)
        : null;
    const approvedPhotos = salonId ? OwnerPortalService.getOfficialApprovedPhotos(salonId) : [];
    const hasMainCover = !!(
      officialProfile?.mainCoverPhotoId &&
      approvedPhotos.some((p) => p.id === officialProfile.mainCoverPhotoId)
    );
    const services = FaceCardStorageEngine.getServices().filter((s) => s.isActive);
    const staff = FaceCardStorageEngine.getStaff().filter((s) => s.isActive);
    const salonProf = FaceCardStorageEngine.getProfile();
    const sub = salonId ? this.getSalonSubscription(salonId) : null;

    return [
      {
        id: 'owner_account',
        labelFa: '۱. ایجاد حساب کاربری مالک سالن',
        labelEn: 'Owner account established',
        completed: !!owner && owner.status === 'ACTIVE',
        detailFa: owner ? `ثبت شده با ایمیل ${owner.email}` : 'حساب مالک هنوز ثبت/وارد نشده است.',
      },
      {
        id: 'ownership_verified',
        labelFa: '۲. احراز مالکیت سالن در دایرکتوری',
        labelEn: 'Salon ownership verified',
        completed: isVerified,
        detailFa: isVerified ? 'درخواست مالکیت تایید شده است.' : 'در انتظار ثبت یا تایید درخواست مالکیت.',
      },
      {
        id: 'profile_reviewed',
        labelFa: '۳. بررسی و تایید مشخصات پروفایل رسمی',
        labelEn: 'Business profile reviewed',
        completed: !!(
          officialProfile &&
          officialProfile.name.trim() &&
          officialProfile.address.trim() &&
          officialProfile.phoneNumber.trim()
        ),
        detailFa: officialProfile ? 'پروفایل رسمی سالن تکمیل است.' : 'نیازمند فعال‌سازی پروفایل رسمی.',
      },
      {
        id: 'main_cover_approved',
        labelFa: '۴. تایید تصویر کاور اصلی سالن توسط مالک',
        labelEn: 'Main cover photograph approved',
        completed: hasMainCover,
        detailFa: hasMainCover ? 'کاور تایید شده انتخاب شده است.' : 'هنوز تصویر تاییدشده‌ای به عنوان کاور انتخاب نشده است.',
      },
      {
        id: 'gallery_reviewed',
        labelFa: '۵. بررسی و تایید گالری تصاویر سالن',
        labelEn: 'Gallery reviewed',
        completed: approvedPhotos.length >= 1,
        detailFa: `${approvedPhotos.length} تصویر تایید شده در گالری رسمی.`,
      },
      {
        id: 'services_configured',
        labelFa: '۶. پیکربندی خدمات و تعرفه سالن',
        labelEn: 'Services configured',
        completed: services.length >= 1,
        detailFa: `${services.length} خدمت فعال ثبت شده است.`,
      },
      {
        id: 'working_hours_configured',
        labelFa: '۷. تنظیم ساعات کاری و روزهای تعطیل',
        labelEn: 'Working hours configured',
        completed: !!(officialProfile?.openTime && officialProfile?.closeTime) || !!(salonProf.openTime && salonProf.closeTime),
        detailFa: `ساعت کاری: ${(officialProfile?.openTime || salonProf.openTime)} الی ${(officialProfile?.closeTime || salonProf.closeTime)}`,
      },
      {
        id: 'staff_configured',
        labelFa: '۸. ثبت و تخصیص پرسنل سالن',
        labelEn: 'Staff configured',
        completed: staff.length >= 1,
        detailFa: `${staff.length} پرسنل فعال در سیستم ثبت شده است.`,
      },
      {
        id: 'appointment_settings',
        labelFa: '۹. بازبینی قوانین نوبت‌دهی و زمان استراحت',
        labelEn: 'Appointment settings reviewed',
        completed: salonProf.appointmentBufferMinutes > 0,
        detailFa: `زمان آماده‌سازی بین نوبت‌ها: ${salonProf.appointmentBufferMinutes} دقیقه.`,
      },
      {
        id: 'plan_selected',
        labelFa: '۱۰. انتخاب پلن تجاری و بررسی اشتراک',
        labelEn: 'Subscription plan selected',
        completed: !!sub,
        detailFa: sub ? `پلن فعلی: ${sub.planId} (${sub.status})` : 'پلنی انتخاب نشده است.',
      },
    ];
  }

  // --- Platform Admin Overview (Aggregate counts only, NO private customer data, NO fake revenue!) ---
  static getAdminPlatformOverview() {
    const salons = FaceCardStorageEngine.getDirectorySalons();
    const claims = OwnerPortalService.getClaims();
    const subs = this.getAllSubscriptions();
    const plans = this.getPlans();
    const intents = this.getPaymentIntents();

    const verifiedSalonsCount = salons.filter((s) => s.isVerified).length;
    const trialCount = subs.filter((s) => s.status === 'TRIAL').length;
    const activeCount = subs.filter((s) => s.status === 'ACTIVE').length;
    const expiredCount = subs.filter((s) => s.status === 'EXPIRED').length;
    const pendingActivationsCount =
      claims.filter((c) => c.status === 'PENDING' || c.status === 'UNDER_REVIEW').length +
      subs.filter((s) => s.status === 'PAYMENT_PENDING').length;

    const planDistribution: Record<PlanId, number> = {
      FREE_DEMO: subs.filter((s) => s.planId === 'FREE_DEMO').length,
      BASIC: subs.filter((s) => s.planId === 'BASIC').length,
      PROFESSIONAL: subs.filter((s) => s.planId === 'PROFESSIONAL').length,
      PREMIUM: subs.filter((s) => s.planId === 'PREMIUM').length,
    };

    // Only count verified external payments, NEVER simulated payments!
    const verifiedPaymentRevenueTomans = intents
      .filter((i) => i.status === 'VERIFIED_EXTERNAL')
      .reduce((sum, i) => sum + i.amountTomans, 0);

    return {
      registeredSalonsCount: salons.length,
      verifiedSalonsCount,
      trialSubscriptionsCount: trialCount,
      activeSubscriptionsCount: activeCount,
      expiredSubscriptionsCount: expiredCount,
      pendingActivationsCount,
      planDistribution,
      verifiedPaymentRevenueTomans,
      isPaymentProviderConnected: this.paymentAdapter.isConfigured,
      plansCount: plans.length,
    };
  }
}
