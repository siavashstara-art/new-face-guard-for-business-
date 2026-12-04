export type Language = 'fa' | 'en';

export type Gender = 'MEN' | 'WOMEN' | 'UNISEX';

export type LoyaltyTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'VIP';

export interface Customer {
  id: string;
  fullName: string;
  phoneNumber: string;
  instagramId?: string;
  gender: Gender;
  notes: string;
  formulaOrPreferences: string;
  allergies: string;
  isVip: boolean;
  expectedReturnIntervalDays: number; // default 21
  lastVisitTimestamp: number | null;
  totalVisitsCount: number;
  totalSpendTomans: number;
  loyaltyPoints: number;
  loyaltyTier: LoyaltyTier;
  photoConsentGiven: boolean;
  createdAtTimestamp: number;
  isArchived: boolean;
}

export type ServiceCategory =
  | 'HAIR'
  | 'BEARD_FACIAL'
  | 'COLORING'
  | 'SKINCARE'
  | 'GROOMING'
  | 'PACKAGE';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMinutes: number;
  priceTomans: number;
  isActive: boolean;
  description: string;
}

export interface StaffMember {
  id: string;
  fullName: string;
  phoneNumber: string;
  jobTitle: string; // e.g. "Senior Stylist", "Color Master", "Barber"
  specialty: string;
  assignedServiceIds: string[];
  workingDays: number[]; // 1=Sat, 2=Sun, 3=Mon, 4=Tue, 5=Wed, 6=Thu, 7=Fri
  startHour: string; // "10:00"
  endHour: string; // "20:00"
  isActive: boolean;
  avatarUrl: string;
  branchId: string;
  createdAtTimestamp: number;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phoneNumber: string;
  isMainBranch: boolean;
}

export type AppointmentStatus =
  | 'SCHEDULED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  staffId: string;
  staffName: string;
  serviceIds: string[];
  serviceNames: string[];
  startTimeTimestamp: number;
  estimatedDurationMinutes: number;
  status: AppointmentStatus;
  notes: string;
  createdAtTimestamp: number;
}

export interface Visit {
  id: string;
  customerId: string;
  customerName: string;
  appointmentId?: string;
  visitTimestamp: number;
  staffId?: string;
  staffName: string;
  serviceIds: string[];
  serviceNames: string[];
  totalAmountTomans: number;
  technicalNotes: string;
  loyaltyPointsEarned: number;
}

export type FollowUpStatus = 'PENDING' | 'CONTACTED' | 'BOOKED' | 'DISMISSED';
export type FollowUpChannel = 'PHONE' | 'WHATSAPP' | 'SMS' | 'IN_PERSON';

export interface ReturnReminder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  lastVisitTimestamp: number;
  daysSinceLastVisit: number;
  expectedIntervalDays: number;
  status: FollowUpStatus;
  channel: FollowUpChannel;
  followUpNotes: string;
  contactedTimestamp: number | null;
  scheduledNextAppointmentId?: string;
}

export type CommunicationType =
  | 'APPOINTMENT_REMINDER'
  | 'RETURN_FOLLOWUP'
  | 'POST_VISIT_FEEDBACK'
  | 'SPECIAL_OFFER'
  | 'CUSTOMER_NOTE';

export interface CommunicationLog {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  type: CommunicationType;
  channel: FollowUpChannel;
  messageText: string;
  staffName: string;
  timestamp: number;
  status: 'PENDING' | 'DISPATCHED' | 'CANCELLED';
}

export interface NotificationReminder {
  id: string;
  appointmentId?: string;
  customerId: string;
  scheduledTime: number;
  title: string;
  message: string;
  isDelivered: boolean;
}

export interface SalonProfile {
  id: string;
  name: string;
  logoUrl?: string;
  ownerName: string;
  businessType: string;
  phoneNumber: string;
  instagramHandle: string;
  telegramHandle?: string;
  address: string;
  workingHours: string;
  openTime: string; // "10:00"
  closeTime: string; // "21:00"
  weeklyClosedDays: number[]; // e.g. [7] for Friday
  appointmentBufferMinutes: number; // e.g. 10 or 15 mins
  returnThresholdDays: number;
  currency: string;
  isRtlPreferred: boolean;
}

export interface DashboardMetrics {
  totalActiveCustomers: number;
  todayAppointmentsCount: number;
  upcomingAppointmentsCount: number;
  completedVisitsCount: number;
  overdueReturnsCount: number;
  todayRevenueTomans: number;
  weeklyRevenueTomans: number;
  monthlyRevenueTomans: number;
}

// --- User Roles & Permissions ---
export type UserRole = 'OWNER' | 'MANAGER' | 'RECEPTIONIST' | 'STAFF';

export interface RolePermissions {
  canEditSalonSettings: boolean;
  canManageStaff: boolean;
  canViewAllFinancials: boolean;
  canDeleteCustomer: boolean;
  canExportDatabase: boolean;
  canBookAppointments: boolean;
  canCompleteVisits: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  OWNER: {
    canEditSalonSettings: true,
    canManageStaff: true,
    canViewAllFinancials: true,
    canDeleteCustomer: true,
    canExportDatabase: true,
    canBookAppointments: true,
    canCompleteVisits: true,
  },
  MANAGER: {
    canEditSalonSettings: true,
    canManageStaff: true,
    canViewAllFinancials: true,
    canDeleteCustomer: false,
    canExportDatabase: true,
    canBookAppointments: true,
    canCompleteVisits: true,
  },
  RECEPTIONIST: {
    canEditSalonSettings: false,
    canManageStaff: false,
    canViewAllFinancials: false,
    canDeleteCustomer: false,
    canExportDatabase: false,
    canBookAppointments: true,
    canCompleteVisits: true,
  },
  STAFF: {
    canEditSalonSettings: false,
    canManageStaff: false,
    canViewAllFinancials: false,
    canDeleteCustomer: false,
    canExportDatabase: false,
    canBookAppointments: false,
    canCompleteVisits: true,
  },
};

// --- Bridal & Groom Virtual Try-On Models ---
export type OutfitCategory =
  | 'BRIDAL_GOWN'
  | 'GROOM_SUIT'
  | 'VEIL_ACCESSORY'
  | 'CEREMONIAL_CLOAK';

export interface BridalGroomOutfit {
  id: string;
  title: string;
  titleFa: string;
  category: OutfitCategory;
  styleType: string;
  imageUrl: string;
  designer: string;
  description: string;
  rentalPriceTomans: number;
  isAvailable: boolean;
}

export interface SavedLook {
  id: string;
  customerId: string;
  customerName: string;
  outfitId: string;
  outfitTitle: string;
  originalPhotoUri: string;
  processedLookUri: string;
  isRealAiProcessed: boolean;
  processingEngineNote: string;
  stylistNotes: string;
  savedTimestamp: number;
}

// --- Perfect Capabilities Models ---
export interface PerfectModuleConfig {
  isSkinAnalysisEnabled: boolean;
  isHairColorSimulatorEnabled: boolean;
  isFaceShapeAdvisorEnabled: boolean;
  isVirtualMakeupEnabled: boolean;
  preferOnDeviceProcessing: boolean;
}

export interface SkinAnalysisResult {
  id: string;
  customerId: string;
  customerName: string;
  overallHealthScore: number;
  hydrationScore: number;
  rednessScore: number;
  textureScore: number;
  skinType: 'DRY' | 'OILY' | 'COMBINATION' | 'NORMAL';
  recommendedServices: string[];
  timestamp: number;
}

export interface HairColorPreset {
  id: string;
  nameEn: string;
  nameFa: string;
  hexColor: string;
  salonFormulaCode: string;
  brandRecommendation: string;
}

// --- Onboarding & Backup Models ---
export interface OnboardingState {
  isCompleted: boolean;
  currentStep: number;
}

export interface BackupData {
  version: number;
  timestamp: number;
  profile: SalonProfile;
  staff: StaffMember[];
  services: ServiceItem[];
  customers: Customer[];
  appointments: Appointment[];
  visits: Visit[];
  reminders: ReturnReminder[];
  savedLooks: SavedLook[];
  communications: CommunicationLog[];
}

// --- Script 11: On-Site Salon Photography & Personalization ---
export type SalonPhotoCategory =
  | 'MAIN_COVER'
  | 'EXTERIOR'
  | 'ENTRANCE'
  | 'RECEPTION'
  | 'INTERIOR'
  | 'DECORATION'
  | 'SERVICE_AREA'
  | 'OTHER';

export type PhotoApprovalStatus =
  | 'DEMO'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'OFFICIAL';

export interface SalonPhoto {
  id: string;
  salonId: string;
  category: SalonPhotoCategory;
  uri: string;
  thumbnailUri?: string;
  date: number;
  caption?: string;
  approvalStatus: PhotoApprovalStatus;
  isMainCover: boolean;
  rejectionReason?: string;
  approvedByOwnerId?: string;
  approvedAtTimestamp?: number;
  targetDomain?: 'DEMO' | 'OFFICIAL';
}

// --- Script 12: Field Visitor Management & Sales CRM ---
export type SalesLeadStatus =
  | 'NEW'
  | 'VISITED'
  | 'DEMO_PREPARED'
  | 'DEMO_PRESENTED'
  | 'INTERESTED'
  | 'FOLLOWUP_REQUIRED'
  | 'NEGOTIATION'
  | 'CONVERTED'
  | 'NOT_INTERESTED'
  | 'UNREACHABLE';

export interface SalesVisitor {
  id: string;
  fullName: string;
  phoneNumber: string;
  assignedTerritory: string; // e.g. "منطقه ۱ و ۳ تهران"
  isActive: boolean;
  totalVisits: number;
  totalConverted: number;
}

export interface SalesLead {
  id: string;
  salonId?: string;
  salonName: string;
  salonCategory: string; // e.g. "سالن زیبایی زنانه VIP", "پیرایشگاه مردانه مدرن"
  district: string; // e.g. "منطقه ۳"
  neighborhood: string; // e.g. "ونک / جردن"
  contactPerson: string;
  phoneNumber: string;
  assignedVisitorId: string;
  assignedVisitorName: string;
  visitDate: number;
  status: SalesLeadStatus;
  interestLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  visitorNotes: string;
  nextFollowUpDate?: number;
  photosCount: number;
  demoPrepared: boolean;
  createdAtTimestamp: number;
}

export interface VisitReport {
  id: string;
  leadId: string;
  salonId?: string;
  salonName: string;
  visitorId: string;
  visitorName: string;
  visitOutcome: string;
  ownerFeedback: string;
  questionsAsked: string;
  requestedFeatures: string;
  objections: string;
  agreedNextAction: string;
  nextFollowUpDate?: number;
  timestamp: number;
}

// --- Script 10: Tehran Salon Directory & Personalized Demo ---
export interface DirectorySalon {
  id: string;
  name: string;
  category: 'MEN' | 'WOMEN' | 'UNISEX';
  city: string; // "تهران"
  district: string; // e.g. "منطقه ۱", "منطقه ۳"
  neighborhood: string; // e.g. "زعفرانیه", "ونک", "سعادت‌آباد"
  address: string;
  phoneNumber: string;
  email?: string;
  website?: string;
  instagramHandle?: string;
  otherSocialLinks?: string[];
  workingDays: number[];
  openTime: string;
  closeTime: string;
  logoUrl?: string;
  description: string;
  dataSource?: string;
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'CLAIM_PENDING';
  isVerified: boolean;
  lastVerificationDate?: number;
  createdAtTimestamp: number;
  updatedAtTimestamp?: number;
}

// --- Script 13: Salon Owner Portal, Profile Claim & Photo Approval ---
export type OwnerAccountStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED';

export interface OwnerAccount {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  passwordHash: string;
  passwordSalt: string;
  status: OwnerAccountStatus;
  role: 'OWNER';
  associatedSalonIds: string[];
  verifiedSalonIds: string[];
  createdAtTimestamp: number;
  lastLoginTimestamp?: number;
}

export interface OwnerSession {
  ownerId: string;
  fullName: string;
  email: string;
  tokenIssuedAt: number;
  isLocalDeviceOnly: true;
}

export type ClaimStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'ADDITIONAL_INFO_REQUIRED'
  | 'APPROVED'
  | 'REJECTED';

export type VerificationMethod =
  | 'PHONE_CALL'
  | 'DOCUMENT_UPLOAD'
  | 'IN_PERSON_VISITOR'
  | 'INSTAGRAM_BIO_CODE';

export interface SalonClaimRequest {
  id: string;
  ownerId: string;
  ownerName: string;
  salonId: string;
  salonName: string;
  contactPerson: string;
  phoneNumber: string;
  email?: string;
  verificationMethod: VerificationMethod;
  evidenceReference: string;
  verificationNotes: string;
  status: ClaimStatus;
  reviewerNote?: string;
  submittedAtTimestamp: number;
  updatedAtTimestamp: number;
}

export interface OfficialSalonProfile {
  salonId: string;
  sourceDirectoryId: string;
  ownerId: string;
  name: string;
  category: 'MEN' | 'WOMEN' | 'UNISEX';
  city: string;
  district: string;
  neighborhood: string;
  address: string;
  phoneNumber: string;
  email: string;
  website: string;
  instagramHandle: string;
  telegramHandle: string;
  otherSocialLinks: string[];
  workingDays: number[];
  openTime: string;
  closeTime: string;
  description: string;
  mainCoverPhotoId?: string;
  approvedPhotoIds: string[];
  dataSourcePreserved: string;
  verificationStatus: 'VERIFIED';
  activatedAtTimestamp: number;
  updatedAtTimestamp: number;
}

export interface ProfileAuditEntry {
  id: string;
  salonId: string;
  actorOwnerId: string;
  actorName: string;
  domain: 'PROFILE' | 'PHOTO' | 'CLAIM' | 'SUBSCRIPTION' | 'ADMIN';
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  timestamp: number;
}

export interface DemoWorkspaceState {
  salonId: string;
  salonName: string;
  isDemoMode: true;
  sampleCustomers: Customer[];
  enteredAtTimestamp: number;
}

// --- Script 14: Commercial Plans, Subscriptions & Feature Entitlements ---
export type PlanId = 'FREE_DEMO' | 'BASIC' | 'PROFESSIONAL' | 'PREMIUM';

export type FeatureKey =
  | 'CUSTOMER_RETURN'
  | 'STAFF_MANAGEMENT'
  | 'APPOINTMENT_CONFLICT'
  | 'BRIDAL_TRYON'
  | 'PERFECT_SKIN_HAIR'
  | 'OFFICIAL_GALLERY'
  | 'DATA_EXPORT'
  | 'UNLIMITED_REPORTS';

export interface CommercialPlan {
  id: PlanId;
  nameEn: string;
  nameFa: string;
  monthlyPriceTomans: number;
  durationDays: number;
  maxStaff: number;
  maxMonthlyAppointments: number;
  maxPhotos: number;
  maxGalleryImages: number;
  enabledFeatures: FeatureKey[];
  reportingLevel: 'BASIC' | 'STANDARD' | 'ADVANCED';
  supportLevel: string;
  isConfigurable: boolean;
}

export type SubscriptionStatus =
  | 'TRIAL'
  | 'ACTIVE'
  | 'PAYMENT_PENDING'
  | 'EXPIRED'
  | 'SUSPENDED'
  | 'CANCELLED';

export interface SalonSubscription {
  id: string;
  salonId: string;
  planId: PlanId;
  pendingPlanId?: PlanId;
  status: SubscriptionStatus;
  startDate: number;
  expirationDate: number;
  enabledFeatures: FeatureKey[];
  usageCounters: {
    staffCount: number;
    monthlyAppointmentsCount: number;
    photosCount: number;
    galleryCount: number;
  };
  lastUpdatedTimestamp: number;
  expirationPolicy: 'READ_ONLY_WITH_EXPORT';
}

export interface PaymentIntentRecord {
  id: string;
  salonId: string;
  ownerId: string;
  requestedPlanId: PlanId;
  amountTomans: number;
  providerName: string;
  status: 'UNCONFIGURED_LOCAL' | 'PAYMENT_PENDING' | 'VERIFIED_EXTERNAL' | 'CANCELLED';
  note: string;
  createdAtTimestamp: number;
}

export interface OnboardingChecklistItem {
  id: string;
  labelFa: string;
  labelEn: string;
  completed: boolean;
  detailFa: string;
}

export interface OnboardingChecklistItem {
  id: string;
  labelFa: string;
  labelEn: string;
  completed: boolean;
  detailFa: string;
}

// --- Script 16: Salon Daily Commission, Staff Settlement and Payout Management ---
export type CommissionType = 'PERCENTAGE_COLLECTED' | 'FIXED_PER_SERVICE' | 'CATEGORY_PERCENTAGE' | 'MIXED_SALARY_COMMISSION';

export interface StaffCommissionSettings {
  staffId: string;
  salonId: string;
  commissionType: CommissionType;
  defaultPercentage: number; // e.g. 40%
  fixedSalaryTomans: number; // e.g. 15000000
  serviceSpecificRates?: Record<string, number>; // serviceId -> percentage or fixed amount
  categoryRates?: Record<string, number>; // category -> percentage
  effectiveDateTimestamp: number;
  isActive: boolean;
}

export interface ServiceCompletionRecord {
  id: string;
  salonId: string;
  staffId: string;
  staffName: string;
  customerId?: string;
  customerName?: string;
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  servicePriceTomans: number;
  discountTomans: number;
  finalCollectedTomans: number;
  completionTimestamp: number;
  appliedCommissionRule: {
    type: CommissionType;
    rateValue: number;
    earnedCommissionTomans: number;
  };
  isSettled: boolean;
  settlementId?: string;
}

export type SettlementStatus = 'UNSETTLED' | 'PARTIALLY_PAID' | 'SETTLED';

export interface SettlementPaymentEntry {
  paymentId: string;
  timestamp: number;
  amountTomans: number;
  paymentMethod: 'CASH' | 'BANK_TRANSFER' | 'CARD_TO_CARD' | 'CHEQUE';
  referenceNumber?: string;
  managerNotes: string;
  recordedByOwnerId: string;
}

export interface SettlementAdjustment {
  adjustmentId: string;
  timestamp: number;
  amountTomans: number; // positive for bonus/correction, negative for deduction/refund
  reason: string;
  recordedByOwnerId: string;
}

export interface DailyStaffStatement {
  staffId: string;
  staffName: string;
  businessDateString: string; // "1405-09-13"
  servicesPerformedCount: number;
  grossRevenueTomans: number;
  discountsTomans: number;
  netCollectedTomans: number;
  commissionEarnedTomans: number;
  fixedSalaryDailyTomans: number;
  adjustmentsTotalTomans: number;
  totalDueTomans: number;
  totalPaidTomans: number;
  remainingBalanceTomans: number;
  status: SettlementStatus;
  completedServices: ServiceCompletionRecord[];
  payments: SettlementPaymentEntry[];
  adjustments: SettlementAdjustment[];
}

export interface DailySettlementRecord {
  id: string;
  salonId: string;
  businessDateString: string; // "1405-09-13"
  totalServicesCount: number;
  totalGrossRevenueTomans: number;
  totalCollectedRevenueTomans: number;
  totalDiscountsTomans: number;
  totalCommissionEarnedTomans: number;
  totalPaidTomans: number;
  totalRemainingPayableTomans: number;
  status: SettlementStatus;
  staffStatements: DailyStaffStatement[];
  lastUpdatedTimestamp: number;
}

export interface CustomerReturnStaffMetric {
  staffId: string;
  staffName: string;
  totalServedCustomers: number;
  returningCustomersCount: number;
  firstTimeCustomersCount: number;
  returnRatePercentage: number;
  revenueFromReturningTomans: number;
  commissionFromReturningTomans: number;
}


