import {
  Customer,
  ServiceItem,
  StaffMember,
  Branch,
  Appointment,
  Visit,
  ReturnReminder,
  CommunicationLog,
  SalonProfile,
  DashboardMetrics,
  BridalGroomOutfit,
  SavedLook,
  PerfectModuleConfig,
  SkinAnalysisResult,
  HairColorPreset,
  UserRole,
  ROLE_PERMISSIONS,
  BackupData,
} from '../types';

const STORAGE_KEYS = {
  DB_VERSION: 'facecard_db_version_v4',
  CUSTOMERS: 'facecard_customers_v4',
  SERVICES: 'facecard_services_v4',
  STAFF: 'facecard_staff_v4',
  APPOINTMENTS: 'facecard_appointments_v4',
  VISITS: 'facecard_visits_v4',
  REMINDERS: 'facecard_reminders_v4',
  COMMUNICATIONS: 'facecard_communications_v4',
  PROFILE: 'facecard_profile_v4',
  BRIDAL_OUTFITS: 'facecard_bridal_outfits_v4',
  SAVED_LOOKS: 'facecard_saved_looks_v4',
  PERFECT_CONFIG: 'facecard_perfect_config_v4',
  SKIN_ANALYSES: 'facecard_skin_analyses_v4',
  ACTIVE_ROLE: 'facecard_active_role_v4',
  ONBOARDING_DONE: 'facecard_onboarding_done_v4',
};

const CURRENT_DB_VERSION = 4;

const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'srv_1',
    name: 'کوپ و کوتاهی تخصصی ژورنالی',
    category: 'HAIR',
    durationMinutes: 45,
    priceTomans: 350000,
    isActive: true,
    description: 'کوتاهی مو با متد روز به همراه شستشو و براشینگ فرم‌دهی',
  },
  {
    id: 'srv_2',
    name: 'اصلاح کلاسیک صورت و آنکادر ریش',
    category: 'BEARD_FACIAL',
    durationMinutes: 30,
    priceTomans: 220000,
    isActive: true,
    description: 'اصلاح با تیغ داغ و فوم گیاهی همراه با افترشیو آبرسان',
  },
  {
    id: 'srv_3',
    name: 'رنگساژ و مش بالیاژ تخصصی',
    category: 'COLORING',
    durationMinutes: 120,
    priceTomans: 1450000,
    isActive: true,
    description: 'ترکیب فرمول اختصاصی اولاپلکس بدون آسیب به ساقه مو',
  },
  {
    id: 'srv_4',
    name: 'پاکسازی عمیق پوست (فیشیال VIP)',
    category: 'SKINCARE',
    durationMinutes: 60,
    priceTomans: 680000,
    isActive: true,
    description: 'بخور گرم، درماپلنینگ، ماسک جلبک و آبرسانی با دستگاه التراسونیک',
  },
  {
    id: 'srv_5',
    name: 'پکیج پیرایش و استایل داماد / جشن',
    category: 'PACKAGE',
    durationMinutes: 90,
    priceTomans: 950000,
    isActive: true,
    description: 'شامل هیرکات، پاکسازی فوری، لایت تراپی و حالت‌دهی ماندگار',
  },
];

const SEED_STAFF: StaffMember[] = [
  {
    id: 'staff_1',
    fullName: 'استاد علیرضا فلاحی',
    phoneNumber: '09121112233',
    jobTitle: 'مدیر فنی و مستر هیرکات',
    specialty: 'کوپ کلاسیک و ژورنالی، گریم داماد',
    assignedServiceIds: ['srv_1', 'srv_2', 'srv_5'],
    workingDays: [1, 2, 3, 4, 5, 6], // شنبه تا پنجشنبه
    startHour: '10:00',
    endHour: '20:00',
    isActive: true,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    branchId: 'branch_main',
    createdAtTimestamp: Date.now() - 300 * 86400000,
  },
  {
    id: 'staff_2',
    fullName: 'مهندس بهاره راد',
    phoneNumber: '09124445566',
    jobTitle: 'کارشناس ارشد رنگ و مراقبت پوست',
    specialty: 'بالیاژ، فیشیال تخصصی VIP، لایت اولاپلکس',
    assignedServiceIds: ['srv_3', 'srv_4'],
    workingDays: [1, 2, 3, 4, 6],
    startHour: '11:00',
    endHour: '19:00',
    isActive: true,
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    branchId: 'branch_main',
    createdAtTimestamp: Date.now() - 250 * 86400000,
  },
  {
    id: 'staff_3',
    fullName: 'سهراب صبوری',
    phoneNumber: '09358889900',
    jobTitle: 'استایلیست و پیرایشگر جوان',
    specialty: 'فید مدرن، ریش کلاسیک، حالت‌دهی',
    assignedServiceIds: ['srv_1', 'srv_2'],
    workingDays: [1, 2, 3, 4, 5, 6],
    startHour: '10:00',
    endHour: '21:00',
    isActive: true,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    branchId: 'branch_main',
    createdAtTimestamp: Date.now() - 100 * 86400000,
  },
];

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

const SEED_CUSTOMERS: Customer[] = [
  {
    id: 'cust_1',
    fullName: 'آرش شایسته',
    phoneNumber: '09123456789',
    instagramId: 'arash.shayesteh',
    gender: 'MEN',
    notes: 'همیشه ساید پارت چپ، خط ریش نرم و طبیعی',
    formulaOrPreferences: 'شامپو بدون سولفات، وکس مات شماره ۳',
    allergies: 'حساسیت خفیف به افترشیو‌های حاوی الکل تند',
    isVip: true,
    expectedReturnIntervalDays: 21,
    lastVisitTimestamp: now - 8 * day,
    totalVisitsCount: 9,
    totalSpendTomans: 3150000,
    loyaltyPoints: 315,
    loyaltyTier: 'GOLD',
    photoConsentGiven: true,
    createdAtTimestamp: now - 180 * day,
    isArchived: false,
  },
  {
    id: 'cust_2',
    fullName: 'سارا پارسا',
    phoneNumber: '09198765432',
    instagramId: 'sara_parsa_art',
    gender: 'WOMEN',
    notes: 'پوست حساس، علاقه‌مند به رنگ‌های کاراملی و عسلی گرم',
    formulaOrPreferences: 'فرمول رنگ: 8.3 + 7.43 با اکسیدان ۶ درصد برند ولا',
    allergies: 'حساسیت به پودر دکلره با آمونیاک بالا (فقط بدون آمونیاک استفاده شود)',
    isVip: true,
    expectedReturnIntervalDays: 28,
    lastVisitTimestamp: now - 36 * day, // OVERDUE!
    totalVisitsCount: 6,
    totalSpendTomans: 4800000,
    loyaltyPoints: 480,
    loyaltyTier: 'GOLD',
    photoConsentGiven: true,
    createdAtTimestamp: now - 150 * day,
    isArchived: false,
  },
  {
    id: 'cust_3',
    fullName: 'امیررضا علیزاده',
    phoneNumber: '09351122334',
    instagramId: '',
    gender: 'MEN',
    notes: 'مدل فید متوسط، خرد کردن بالای مو',
    formulaOrPreferences: 'پودر حجم‌دهنده و اسپری مات',
    allergies: '',
    isVip: false,
    expectedReturnIntervalDays: 14,
    lastVisitTimestamp: now - 22 * day, // OVERDUE!
    totalVisitsCount: 5,
    totalSpendTomans: 1100000,
    loyaltyPoints: 110,
    loyaltyTier: 'SILVER',
    photoConsentGiven: false,
    createdAtTimestamp: now - 90 * day,
    isArchived: false,
  },
  {
    id: 'cust_4',
    fullName: 'مهسا نوری',
    phoneNumber: '09124455667',
    instagramId: 'mahsa.noori.design',
    gender: 'WOMEN',
    notes: 'عاشق فیشیال تخصصی و مراقبت دور چشم',
    formulaOrPreferences: 'سرم ویتامین سی ۱۰٪ و ماسک طلا',
    allergies: '',
    isVip: false,
    expectedReturnIntervalDays: 30,
    lastVisitTimestamp: now - 15 * day,
    totalVisitsCount: 3,
    totalSpendTomans: 2040000,
    loyaltyPoints: 204,
    loyaltyTier: 'SILVER',
    photoConsentGiven: true,
    createdAtTimestamp: now - 60 * day,
    isArchived: false,
  },
  {
    id: 'cust_5',
    fullName: 'بردیا کیانی',
    phoneNumber: '09109988776',
    instagramId: '',
    gender: 'MEN',
    notes: 'مشتری جدید، معرفی شده توسط آرش شایسته',
    formulaOrPreferences: 'کوتاهی مرتب و یکدست',
    allergies: '',
    isVip: false,
    expectedReturnIntervalDays: 21,
    lastVisitTimestamp: null,
    totalVisitsCount: 0,
    totalSpendTomans: 0,
    loyaltyPoints: 0,
    loyaltyTier: 'BRONZE',
    photoConsentGiven: false,
    createdAtTimestamp: now - 2 * day,
    isArchived: false,
  },
];

const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 'appt_1',
    customerId: 'cust_1',
    customerName: 'آرش شایسته',
    customerPhone: '09123456789',
    staffId: 'staff_1',
    staffName: 'استاد علیرضا فلاحی',
    serviceIds: ['srv_1', 'srv_2'],
    serviceNames: ['کوپ و کوتاهی تخصصی ژورنالی', 'اصلاح کلاسیک صورت و آنکادر ریش'],
    startTimeTimestamp: now + 2 * 60 * 60 * 1000, // Today in 2 hours
    estimatedDurationMinutes: 75,
    status: 'CONFIRMED',
    notes: 'جلسه کاری دارد و می‌خواهد سریع‌تر آماده شود',
    createdAtTimestamp: now - 1 * day,
  },
  {
    id: 'appt_2',
    customerId: 'cust_4',
    customerName: 'مهسا نوری',
    customerPhone: '09124455667',
    staffId: 'staff_2',
    staffName: 'مهندس بهاره راد',
    serviceIds: ['srv_4'],
    serviceNames: ['پاکسازی عمیق پوست (فیشیال VIP)'],
    startTimeTimestamp: now + 5 * 60 * 60 * 1000, // Today in 5 hours
    estimatedDurationMinutes: 60,
    status: 'SCHEDULED',
    notes: 'تست ماسک کلاژن جدید',
    createdAtTimestamp: now - 2 * day,
  },
  {
    id: 'appt_3',
    customerId: 'cust_5',
    customerName: 'بردیا کیانی',
    customerPhone: '09109988776',
    staffId: 'staff_3',
    staffName: 'سهراب صبوری',
    serviceIds: ['srv_1'],
    serviceNames: ['کوپ و کوتاهی تخصصی ژورنالی'],
    startTimeTimestamp: now + 26 * 60 * 60 * 1000, // Tomorrow
    estimatedDurationMinutes: 45,
    status: 'SCHEDULED',
    notes: 'اولین مراجعه مشتری',
    createdAtTimestamp: now - 4 * 60 * 60 * 1000,
  },
];

const SEED_VISITS: Visit[] = [
  {
    id: 'vst_1',
    customerId: 'cust_1',
    customerName: 'آرش شایسته',
    visitTimestamp: now - 8 * day,
    staffId: 'staff_1',
    staffName: 'استاد علیرضا فلاحی',
    serviceIds: ['srv_1', 'srv_2'],
    serviceNames: ['کوپ و کوتاهی تخصصی ژورنالی', 'اصلاح کلاسیک صورت و آنکادر ریش'],
    totalAmountTomans: 570000,
    technicalNotes: 'کوپ لیرینگ ملایم با فید ۴ میلی‌متر، ریش خط‌کشی شد',
    loyaltyPointsEarned: 57,
  },
  {
    id: 'vst_2',
    customerId: 'cust_2',
    customerName: 'سارا پارسا',
    visitTimestamp: now - 36 * day,
    staffId: 'staff_2',
    staffName: 'مهندس بهاره راد',
    serviceIds: ['srv_3'],
    serviceNames: ['رنگساژ و مش بالیاژ تخصصی'],
    totalAmountTomans: 1450000,
    technicalNotes: 'دکلره بدون آمونیاک پایه ۸، رنگساژ بژ شنی',
    loyaltyPointsEarned: 145,
  },
  {
    id: 'vst_3',
    customerId: 'cust_3',
    customerName: 'امیررضا علیزاده',
    visitTimestamp: now - 22 * day,
    staffId: 'staff_1',
    staffName: 'استاد علیرضا فلاحی',
    serviceIds: ['srv_1'],
    serviceNames: ['کوپ و کوتاهی تخصصی ژورنالی'],
    totalAmountTomans: 350000,
    technicalNotes: 'تیپر فید منظم دور سر',
    loyaltyPointsEarned: 35,
  },
  {
    id: 'vst_4',
    customerId: 'cust_4',
    customerName: 'مهسا نوری',
    visitTimestamp: now - 15 * day,
    staffId: 'staff_2',
    staffName: 'مهندس بهاره راد',
    serviceIds: ['srv_4'],
    serviceNames: ['پاکسازی عمیق پوست (فیشیال VIP)'],
    totalAmountTomans: 680000,
    technicalNotes: 'پیلینگ ملایم با آبرسانی عمیق جلبک اسپیریولینا',
    loyaltyPointsEarned: 68,
  },
];

const SEED_PROFILE: SalonProfile = {
  id: 'profile_1',
  name: 'سالن زیبایی و استایل فیس‌کارت',
  logoUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=200&q=80',
  ownerName: 'استاد علیرضا فلاحی',
  businessType: 'سالن تخصصی زیبایی و پیرایش',
  phoneNumber: '02188776655',
  instagramHandle: '@facecard.salon',
  telegramHandle: '@facecard_vip',
  address: 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، برج سپهر، طبقه ۳',
  workingHours: 'همه روزه ۱۰:۰۰ الی ۲۱:۰۰ (جمعه‌ها تعطیل)',
  openTime: '10:00',
  closeTime: '21:00',
  weeklyClosedDays: [7], // Friday
  appointmentBufferMinutes: 15,
  returnThresholdDays: 21,
  currency: 'تومان',
  isRtlPreferred: true,
};

const SEED_COMMUNICATIONS: CommunicationLog[] = [
  {
    id: 'comm_1',
    customerId: 'cust_1',
    customerName: 'آرش شایسته',
    customerPhone: '09123456789',
    type: 'APPOINTMENT_REMINDER',
    channel: 'SMS',
    messageText: 'نوبت شما برای ساعت ۱۲:۳۰ با استاد فلاحی تأیید شد. منتظر دیدار شما هستیم.',
    staffName: 'سیستم خودکار',
    timestamp: now - 2 * 60 * 60 * 1000,
    status: 'DISPATCHED',
  },
  {
    id: 'comm_2',
    customerId: 'cust_2',
    customerName: 'سارا پارسا',
    customerPhone: '09198765432',
    type: 'RETURN_FOLLOWUP',
    channel: 'WHATSAPP',
    messageText: 'سلام خانم پارسا گرامی، بیش از ۳۰ روز از نوبت رنگساژ قبلی گذشته است. آیا تمایل به هماهنگی مجدد دارید؟',
    staffName: 'مهندس بهاره راد',
    timestamp: now - 1 * day,
    status: 'DISPATCHED',
  },
];

export class FaceCardStorageEngine {
  static initDatabase() {
    try {
      const version = localStorage.getItem(STORAGE_KEYS.DB_VERSION);
      if (!version) {
        localStorage.setItem(STORAGE_KEYS.DB_VERSION, String(CURRENT_DB_VERSION));
        localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(SEED_SERVICES));
        localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(SEED_STAFF));
        localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(SEED_CUSTOMERS));
        localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(SEED_APPOINTMENTS));
        localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(SEED_VISITS));
        localStorage.setItem(STORAGE_KEYS.COMMUNICATIONS, JSON.stringify(SEED_COMMUNICATIONS));
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(SEED_PROFILE));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, 'OWNER');
        localStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
        this.generateReturnReminders();
        this.getBridalOutfits();
      }
    } catch (e) {
      console.warn('Storage engine init error:', e);
    }
  }

  // --- Roles ---
  static getActiveRole(): UserRole {
    return (localStorage.getItem(STORAGE_KEYS.ACTIVE_ROLE) as UserRole) || 'OWNER';
  }

  static setActiveRole(role: UserRole): void {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, role);
  }

  static getPermissions(): typeof ROLE_PERMISSIONS['OWNER'] {
    const role = this.getActiveRole();
    return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.OWNER;
  }

  // --- Customers ---
  static getCustomers(): Customer[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      if (!data) return SEED_CUSTOMERS;
      return JSON.parse(data);
    } catch {
      return SEED_CUSTOMERS;
    }
  }

  static saveCustomers(customers: Customer[]): void {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    this.generateReturnReminders();
  }

  static addCustomer(customer: Omit<Customer, 'id' | 'createdAtTimestamp'>): Customer {
    const customers = this.getCustomers();
    const newCustomer: Customer = {
      ...customer,
      id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAtTimestamp: Date.now(),
      isArchived: false,
    };
    customers.unshift(newCustomer);
    this.saveCustomers(customers);
    return newCustomer;
  }

  static updateCustomer(updated: Customer): void {
    const customers = this.getCustomers();
    const index = customers.findIndex((c) => c.id === updated.id);
    if (index !== -1) {
      customers[index] = updated;
      this.saveCustomers(customers);
    }
  }

  static deleteCustomerSafely(customerId: string): { success: boolean; message: string } {
    const customers = this.getCustomers();
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return { success: false, message: 'مشتری یافت نشد' };

    const visits = this.getVisits().filter((v) => v.customerId === customerId);
    const activeAppts = this.getAppointments().filter(
      (a) => a.customerId === customerId && (a.status === 'SCHEDULED' || a.status === 'CONFIRMED')
    );

    if (activeAppts.length > 0) {
      return {
        success: false,
        message: 'این مشتری دارای نوبت‌های آینده فعال است. ابتدا نوبت‌ها را لغو یا منتقل نمایید.',
      };
    }

    if (visits.length > 0) {
      customer.isArchived = true;
      this.saveCustomers(customers);
      return {
        success: true,
        message: 'مشتری به دلیل داشتن سوابق تراکنش مالی به بخش بایگانی امن منتقل شد.',
      };
    }

    const filtered = customers.filter((c) => c.id !== customerId);
    this.saveCustomers(filtered);
    return { success: true, message: 'مشتری با موفقیت حذف گردید.' };
  }

  // --- Staff Management ---
  static getStaff(): StaffMember[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STAFF);
      if (!data) return SEED_STAFF;
      return JSON.parse(data);
    } catch {
      return SEED_STAFF;
    }
  }

  static saveStaff(staff: StaffMember[]): void {
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staff));
  }

  static addStaff(staffData: Omit<StaffMember, 'id' | 'createdAtTimestamp'>): StaffMember {
    const list = this.getStaff();
    const newStaff: StaffMember = {
      ...staffData,
      id: `staff_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAtTimestamp: Date.now(),
    };
    list.push(newStaff);
    this.saveStaff(list);
    return newStaff;
  }

  static updateStaff(staff: StaffMember): void {
    const list = this.getStaff();
    const index = list.findIndex((s) => s.id === staff.id);
    if (index !== -1) {
      list[index] = staff;
      this.saveStaff(list);
    }
  }

  static toggleStaffActive(id: string): void {
    const list = this.getStaff();
    const item = list.find((s) => s.id === id);
    if (item) {
      item.isActive = !item.isActive;
      this.saveStaff(list);
    }
  }

  // --- Services ---
  static getServices(): ServiceItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SERVICES);
      if (!data) return SEED_SERVICES;
      return JSON.parse(data);
    } catch {
      return SEED_SERVICES;
    }
  }

  static saveServices(services: ServiceItem[]): void {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
  }

  static addService(service: Omit<ServiceItem, 'id'>): ServiceItem {
    const services = this.getServices();
    const newService: ServiceItem = {
      ...service,
      id: `srv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };
    services.push(newService);
    this.saveServices(services);
    return newService;
  }

  static updateService(service: ServiceItem): void {
    const services = this.getServices();
    const index = services.findIndex((s) => s.id === service.id);
    if (index !== -1) {
      services[index] = service;
      this.saveServices(services);
    }
  }

  static deleteService(serviceId: string): void {
    const services = this.getServices().filter((s) => s.id !== serviceId);
    this.saveServices(services);
  }

  // --- Appointments & Conflict Checker ---
  static getAppointments(): Appointment[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
      if (!data) return SEED_APPOINTMENTS;
      return JSON.parse(data);
    } catch {
      return SEED_APPOINTMENTS;
    }
  }

  static saveAppointments(appts: Appointment[]): void {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appts));
  }

  /**
   * Conflict Detection: Checks if staff or customer has an overlapping appointment,
   * taking into account duration and the salon's buffer time!
   */
  static checkAppointmentConflict(
    staffId: string,
    startTime: number,
    durationMinutes: number,
    excludeApptId?: string
  ): { hasConflict: boolean; conflictingAppt?: Appointment } {
    const profile = this.getProfile();
    const bufferMillis = (profile.appointmentBufferMinutes || 10) * 60 * 1000;
    const endTime = startTime + durationMinutes * 60 * 1000;

    const appointments = this.getAppointments().filter(
      (a) => a.id !== excludeApptId && a.status !== 'CANCELLED' && a.staffId === staffId
    );

    for (const appt of appointments) {
      const existingStart = appt.startTimeTimestamp;
      const existingEnd = existingStart + appt.estimatedDurationMinutes * 60 * 1000 + bufferMillis;

      // Overlap condition
      if (startTime < existingEnd && endTime + bufferMillis > existingStart) {
        return { hasConflict: true, conflictingAppt: appt };
      }
    }

    return { hasConflict: false };
  }

  static createAppointment(appt: Omit<Appointment, 'id' | 'createdAtTimestamp'>): {
    success: boolean;
    appointment?: Appointment;
    error?: string;
  } {
    // Validate conflict
    const conflict = this.checkAppointmentConflict(
      appt.staffId,
      appt.startTimeTimestamp,
      appt.estimatedDurationMinutes
    );

    if (conflict.hasConflict && conflict.conflictingAppt) {
      return {
        success: false,
        error: `تداخل زمانی با نوبت دیگرِ ${conflict.conflictingAppt.staffName} (${conflict.conflictingAppt.customerName}). لطفاً ساعت دیگری انتخاب نمایید.`,
      };
    }

    const list = this.getAppointments();
    const newAppt: Appointment = {
      ...appt,
      id: `appt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAtTimestamp: Date.now(),
    };
    list.unshift(newAppt);
    this.saveAppointments(list);

    // Auto-create reminder log
    this.logCommunication({
      customerId: appt.customerId,
      customerName: appt.customerName,
      customerPhone: appt.customerPhone,
      type: 'APPOINTMENT_REMINDER',
      channel: 'SMS',
      messageText: `نوبت شما برای ساعت ${new Date(appt.startTimeTimestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })} با ${appt.staffName} ثبت شد.`,
      staffName: appt.staffName,
      status: 'PENDING',
    });

    return { success: true, appointment: newAppt };
  }

  static updateAppointmentStatus(apptId: string, status: Appointment['status']): void {
    const list = this.getAppointments();
    const item = list.find((a) => a.id === apptId);
    if (item) {
      item.status = status;
      this.saveAppointments(list);
    }
  }

  static rescheduleAppointment(
    apptId: string,
    newTimestamp: number,
    durationMinutes: number
  ): { success: boolean; error?: string } {
    const list = this.getAppointments();
    const item = list.find((a) => a.id === apptId);
    if (!item) return { success: false, error: 'نوبت یافت نشد' };

    const conflict = this.checkAppointmentConflict(
      item.staffId,
      newTimestamp,
      durationMinutes,
      apptId
    );
    if (conflict.hasConflict) {
      return {
        success: false,
        error: 'در این ساعت برای آرایشگر مورد نظر تداخل زمانی وجود دارد.',
      };
    }

    item.startTimeTimestamp = newTimestamp;
    item.estimatedDurationMinutes = durationMinutes;
    item.status = 'SCHEDULED';
    this.saveAppointments(list);
    return { success: true };
  }

  static completeAppointment(
    apptId: string,
    totalBillTomans: number,
    staffName: string,
    technicalNotes: string
  ): Visit | null {
    const appts = this.getAppointments();
    const appt = appts.find((a) => a.id === apptId);
    if (!appt) return null;

    appt.status = 'COMPLETED';
    this.saveAppointments(appts);

    const visitId = `vst_${Date.now()}`;
    const visitTime = Date.now();
    const loyaltyPointsEarned = Math.floor(totalBillTomans / 10000);

    const visit: Visit = {
      id: visitId,
      customerId: appt.customerId,
      customerName: appt.customerName,
      appointmentId: appt.id,
      visitTimestamp: visitTime,
      staffId: appt.staffId,
      staffName: staffName || appt.staffName,
      serviceIds: appt.serviceIds,
      serviceNames: appt.serviceNames,
      totalAmountTomans: totalBillTomans,
      technicalNotes: technicalNotes || appt.notes,
      loyaltyPointsEarned,
    };

    const visits = this.getVisits();
    visits.unshift(visit);
    this.saveVisits(visits);

    // Update customer stats
    const customers = this.getCustomers();
    const customer = customers.find((c) => c.id === appt.customerId);
    if (customer) {
      customer.lastVisitTimestamp = visitTime;
      customer.totalVisitsCount = (customer.totalVisitsCount || 0) + 1;
      customer.totalSpendTomans = (customer.totalSpendTomans || 0) + totalBillTomans;
      customer.loyaltyPoints = (customer.loyaltyPoints || 0) + loyaltyPointsEarned;

      if (customer.loyaltyPoints >= 700) customer.loyaltyTier = 'VIP';
      else if (customer.loyaltyPoints >= 300) customer.loyaltyTier = 'GOLD';
      else if (customer.loyaltyPoints >= 100) customer.loyaltyTier = 'SILVER';
      else customer.loyaltyTier = 'BRONZE';

      this.saveCustomers(customers);
    }

    return visit;
  }

  // --- Visits ---
  static getVisits(): Visit[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VISITS);
      if (!data) return SEED_VISITS;
      return JSON.parse(data);
    } catch {
      return SEED_VISITS;
    }
  }

  static saveVisits(visits: Visit[]): void {
    localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(visits));
  }

  // --- Communications ---
  static getCommunications(): CommunicationLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMMUNICATIONS);
      if (!data) return SEED_COMMUNICATIONS;
      return JSON.parse(data);
    } catch {
      return SEED_COMMUNICATIONS;
    }
  }

  static logCommunication(log: Omit<CommunicationLog, 'id' | 'timestamp'>): CommunicationLog {
    const list = this.getCommunications();
    const newLog: CommunicationLog = {
      ...log,
      id: `comm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
    };
    list.unshift(newLog);
    localStorage.setItem(STORAGE_KEYS.COMMUNICATIONS, JSON.stringify(list));
    return newLog;
  }

  // --- Customer Return System ---
  static generateReturnReminders(): ReturnReminder[] {
    const customers = this.getCustomers().filter((c) => !c.isArchived);
    const existingReminders = this.getReturnReminders();
    const currentTime = Date.now();
    const reminders: ReturnReminder[] = [];

    customers.forEach((c) => {
      if (c.lastVisitTimestamp) {
        const diffDays = Math.max(
          0,
          Math.floor((currentTime - c.lastVisitTimestamp) / (1000 * 60 * 60 * 24))
        );
        const cycle = c.expectedReturnIntervalDays || 21;

        if (diffDays >= cycle) {
          const existing = existingReminders.find((r) => r.customerId === c.id);
          reminders.push({
            id: existing ? existing.id : `rem_${c.id}`,
            customerId: c.id,
            customerName: c.fullName,
            customerPhone: c.phoneNumber,
            lastVisitTimestamp: c.lastVisitTimestamp,
            daysSinceLastVisit: diffDays,
            expectedIntervalDays: cycle,
            status: existing ? existing.status : 'PENDING',
            channel: existing ? existing.channel : 'PHONE',
            followUpNotes: existing ? existing.followUpNotes : '',
            contactedTimestamp: existing ? existing.contactedTimestamp : null,
          });
        }
      }
    });

    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
    return reminders;
  }

  static getReturnReminders(): ReturnReminder[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.REMINDERS);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static updateReminderStatus(
    reminderId: string,
    status: ReturnReminder['status'],
    channel: ReturnReminder['channel'],
    notes: string
  ): void {
    const reminders = this.getReturnReminders();
    const item = reminders.find((r) => r.id === reminderId);
    if (item) {
      item.status = status;
      item.channel = channel;
      item.followUpNotes = notes;
      item.contactedTimestamp = Date.now();
      localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));

      this.logCommunication({
        customerId: item.customerId,
        customerName: item.customerName,
        customerPhone: item.customerPhone,
        type: 'RETURN_FOLLOWUP',
        channel: channel,
        messageText: notes || `پیگیری وضعیت بازگشت مشتری با نتیجه: ${status}`,
        staffName: 'پرسنل سالن',
        status: 'DISPATCHED',
      });
    }
  }

  // --- Profile ---
  static getProfile(): SalonProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (!data) return SEED_PROFILE;
      return JSON.parse(data);
    } catch {
      return SEED_PROFILE;
    }
  }

  static saveProfile(profile: SalonProfile): void {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }

  // --- Bridal & Groom ---
  static getBridalOutfits(): BridalGroomOutfit[] {
    const defaultOutfits: BridalGroomOutfit[] = [
      {
        id: 'outfit_bg_1',
        title: 'Royal French Lace Ballgown',
        titleFa: 'لباس عروس پرنسسی با دانتل برجسته فرانسوی',
        category: 'BRIDAL_GOWN',
        styleType: 'کلاسیک سلطنتی با دنباله ۲ متری',
        imageUrl: 'https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=800&q=80',
        designer: 'مزون لوکس پارسیان',
        description: 'طراحی شده با کریستال‌های سواروسکی دست‌دوز، کرست فنردوزی شده و دنباله ابریشمی مجلل.',
        rentalPriceTomans: 12000000,
        isAvailable: true,
      },
      {
        id: 'outfit_bg_2',
        title: 'Minimalist Mermaid Silk Gown',
        titleFa: 'لباس عروس مدل ماهی مینیمال ساتن ابریشم',
        category: 'BRIDAL_GOWN',
        styleType: 'مدرن و فیت با پشت باز کرواتی',
        imageUrl: 'https://images.unsplash.com/photo-1549416878-b9ca35c2d47b?auto=format&fit=crop&w=800&q=80',
        designer: 'آتلیه طراحی شیدا',
        description: 'ساتن آمریکایی خالص با افتادگی فوق‌العاده و برش راسته بسیار خوش‌فرم.',
        rentalPriceTomans: 9500000,
        isAvailable: true,
      },
      {
        id: 'outfit_bg_3',
        title: 'Classic Midnight Black Tuxedo',
        titleFa: 'تاکسیدو کلاسیک مشکی دامادی با یقه شال ساتن',
        category: 'GROOM_SUIT',
        styleType: 'تاکسیدو تک‌دکمه با پاپیون ابریشم',
        imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
        designer: 'هاوس آو استایل داماد',
        description: 'پارچه پشمی سوپر ۱۶۰ ویتاله باربریس ایتالیا، جلیقه دوبل همرنگ و دکمه‌سردست نقره.',
        rentalPriceTomans: 5500000,
        isAvailable: true,
      },
      {
        id: 'outfit_bg_4',
        title: 'Diplomatic Navy Royal Suit',
        titleFa: 'کت‌وشلوار سرمه‌ای کژوال دیپلماتیک با جلیقه سلطنتی',
        category: 'GROOM_SUIT',
        styleType: 'اسلیم‌فیت سه تکه رسمی',
        imageUrl: 'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=800&q=80',
        designer: 'بوتیک آقایان سپهر',
        description: 'رنگ سرمه‌ای با بافت ملانژ لطیف، بسیار مناسب جشن‌های عصرگاهی و فضای باز.',
        rentalPriceTomans: 4800000,
        isAvailable: true,
      },
      {
        id: 'outfit_bg_5',
        title: 'Baroque Pearl Bridal Crown & Veil',
        titleFa: 'تور سر دست‌دوز و تاج مروارید باروک کریستال',
        category: 'VEIL_ACCESSORY',
        styleType: 'اکسسوری سلطنتی',
        imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
        designer: 'گالری تاج باروک',
        description: 'تور بلند حریر ترک همراه با تاج مروارید پرورشی و آبکاری رادیوم.',
        rentalPriceTomans: 1800000,
        isAvailable: true,
      },
      {
        id: 'outfit_bg_6',
        title: 'Embroidered Ceremonial Cloak',
        titleFa: 'شنل و عبای مجلسی حریر ژاکارد نگین‌دوزی',
        category: 'CEREMONIAL_CLOAK',
        styleType: 'پوشش تشریفاتی اصیل ایرانی',
        imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
        designer: 'مجموعه فاخر نیاوران',
        description: 'دوخت ظریف با نخ زرین و نقره‌فام، آستر ساتن ضدتعریق برای مراسم عقد و نامزدی.',
        rentalPriceTomans: 2400000,
        isAvailable: true,
      },
    ];

    try {
      const data = localStorage.getItem(STORAGE_KEYS.BRIDAL_OUTFITS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.BRIDAL_OUTFITS, JSON.stringify(defaultOutfits));
        return defaultOutfits;
      }
      return JSON.parse(data);
    } catch {
      return defaultOutfits;
    }
  }

  static getSavedLooks(): SavedLook[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_LOOKS);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static getSavedLooksForCustomer(customerId: string): SavedLook[] {
    return this.getSavedLooks().filter((l) => l.customerId === customerId);
  }

  static saveLook(look: Omit<SavedLook, 'id' | 'savedTimestamp'>): SavedLook {
    const list = this.getSavedLooks();
    const newLook: SavedLook = {
      ...look,
      id: `look_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      savedTimestamp: Date.now(),
    };
    list.unshift(newLook);
    localStorage.setItem(STORAGE_KEYS.SAVED_LOOKS, JSON.stringify(list));
    return newLook;
  }

  static deleteSavedLook(lookId: string): void {
    const list = this.getSavedLooks().filter((l) => l.id !== lookId);
    localStorage.setItem(STORAGE_KEYS.SAVED_LOOKS, JSON.stringify(list));
  }

  // --- Perfect Capabilities ---
  static getPerfectConfig(): PerfectModuleConfig {
    const defaultConfig: PerfectModuleConfig = {
      isSkinAnalysisEnabled: true,
      isHairColorSimulatorEnabled: true,
      isFaceShapeAdvisorEnabled: true,
      isVirtualMakeupEnabled: false,
      preferOnDeviceProcessing: true,
    };
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PERFECT_CONFIG);
      if (!data) return defaultConfig;
      return JSON.parse(data);
    } catch {
      return defaultConfig;
    }
  }

  static savePerfectConfig(config: PerfectModuleConfig): void {
    localStorage.setItem(STORAGE_KEYS.PERFECT_CONFIG, JSON.stringify(config));
  }

  static getSkinAnalyses(): SkinAnalysisResult[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SKIN_ANALYSES);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveSkinAnalysis(
    analysis: Omit<SkinAnalysisResult, 'id' | 'timestamp'>
  ): SkinAnalysisResult {
    const list = this.getSkinAnalyses();
    const newResult: SkinAnalysisResult = {
      ...analysis,
      id: `skin_${Date.now()}`,
      timestamp: Date.now(),
    };
    list.unshift(newResult);
    localStorage.setItem(STORAGE_KEYS.SKIN_ANALYSES, JSON.stringify(list));
    return newResult;
  }

  static getHairColorPresets(): HairColorPreset[] {
    return [
      {
        id: 'hc_1',
        nameEn: 'Platinum Ice Blonde',
        nameFa: 'بلوند پلاتینه یخی',
        hexColor: '#E2E8F0',
        salonFormulaCode: '10/16 + 0/88 (Wella Koleston)',
        brandRecommendation: 'دکلره پایه ۱۰ بدون زردی با اکسیدان ۶٪',
      },
      {
        id: 'hc_2',
        nameEn: 'Warm Honey Caramel',
        nameFa: 'کاراملی عسلی گرم',
        hexColor: '#D97706',
        salonFormulaCode: '8/38 + 7/73 (Igora Royal)',
        brandRecommendation: 'پایه ۷ لایت با تکنیک آمبره فرانسوی',
      },
      {
        id: 'hc_3',
        nameEn: 'Fiery Copper Amber',
        nameFa: 'مسی کهربایی آتشین',
        hexColor: '#EA580C',
        salonFormulaCode: '7/43 + 6/34 (L\'Oreal Majirel)',
        brandRecommendation: 'رنگساژ روی موی پایه ۶ با اکسیدان ۹٪',
      },
      {
        id: 'hc_4',
        nameEn: 'Silky Chocolate Espresso',
        nameFa: 'قهوه‌ای شکلاتی اسپرسو',
        hexColor: '#451A03',
        salonFormulaCode: '5/77 + 4/0 (Wella Color Touch)',
        brandRecommendation: 'رنگ بدون آمونیاک براق با شاین بالا',
      },
      {
        id: 'hc_5',
        nameEn: 'Velvet Blue Black',
        nameFa: 'مشکی پرکلاغی مخملی',
        hexColor: '#0F172A',
        salonFormulaCode: '2/8 (Schwarzkopf Igora)',
        brandRecommendation: 'پوشش کامل تارهای سفید با پیگمنت قوی',
      },
    ];
  }

  // --- Strict Database-derived Metrics ---
  static getDashboardMetrics(): DashboardMetrics {
    const customers = this.getCustomers().filter((c) => !c.isArchived);
    const appointments = this.getAppointments();
    const visits = this.getVisits();
    const reminders = this.getReturnReminders().filter((r) => r.status === 'PENDING');

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const endOfToday = startOfToday + 24 * 60 * 60 * 1000 - 1;
    const startOfWeek = startOfToday - 7 * 24 * 60 * 60 * 1000;
    const startOfMonth = startOfToday - 30 * 24 * 60 * 60 * 1000;

    const todayAppointments = appointments.filter(
      (a) => a.startTimeTimestamp >= startOfToday && a.startTimeTimestamp <= endOfToday
    );

    const upcomingAppointments = appointments.filter(
      (a) => a.startTimeTimestamp >= now.getTime() && a.status !== 'CANCELLED'
    );

    const todayRevenue = visits
      .filter((v) => v.visitTimestamp >= startOfToday && v.visitTimestamp <= endOfToday)
      .reduce((sum, v) => sum + v.totalAmountTomans, 0);

    const weeklyRevenue = visits
      .filter((v) => v.visitTimestamp >= startOfWeek && v.visitTimestamp <= endOfToday)
      .reduce((sum, v) => sum + v.totalAmountTomans, 0);

    const monthlyRevenue = visits
      .filter((v) => v.visitTimestamp >= startOfMonth && v.visitTimestamp <= endOfToday)
      .reduce((sum, v) => sum + v.totalAmountTomans, 0);

    return {
      totalActiveCustomers: customers.length,
      todayAppointmentsCount: todayAppointments.length,
      upcomingAppointmentsCount: upcomingAppointments.length,
      completedVisitsCount: visits.length,
      overdueReturnsCount: reminders.length,
      todayRevenueTomans: todayRevenue,
      weeklyRevenueTomans: weeklyRevenue,
      monthlyRevenueTomans: monthlyRevenue,
    };
  }

  // --- Backup & Restore ---
  static exportFullBackup(): BackupData {
    return {
      version: CURRENT_DB_VERSION,
      timestamp: Date.now(),
      profile: this.getProfile(),
      staff: this.getStaff(),
      services: this.getServices(),
      customers: this.getCustomers(),
      appointments: this.getAppointments(),
      visits: this.getVisits(),
      reminders: this.getReturnReminders(),
      savedLooks: this.getSavedLooks(),
      communications: this.getCommunications(),
    };
  }

  static restoreBackup(backup: BackupData): { success: boolean; message: string } {
    try {
      if (!backup || !backup.version || !backup.customers) {
        return { success: false, message: 'ساختار فایل پشتیبان نامعتبر است.' };
      }

      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(backup.profile));
      localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(backup.staff || []));
      localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(backup.services || []));
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(backup.customers || []));
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(backup.appointments || []));
      localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(backup.visits || []));
      localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(backup.reminders || []));
      localStorage.setItem(STORAGE_KEYS.SAVED_LOOKS, JSON.stringify(backup.savedLooks || []));
      localStorage.setItem(STORAGE_KEYS.COMMUNICATIONS, JSON.stringify(backup.communications || []));

      return {
        success: true,
        message: 'بازیابی اطلاعات پایگاه داده با موفقیت و بدون نقص انجام شد.',
      };
    } catch (e) {
      return { success: false, message: 'خطا در خواندن فایل پشتیبان: ' + String(e) };
    }
  }

  // Reset database for test verification
  static resetToSeedData(): void {
    localStorage.setItem(STORAGE_KEYS.DB_VERSION, String(CURRENT_DB_VERSION));
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(SEED_SERVICES));
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(SEED_STAFF));
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(SEED_CUSTOMERS));
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(SEED_APPOINTMENTS));
    localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(SEED_VISITS));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(SEED_PROFILE));
    localStorage.setItem(STORAGE_KEYS.COMMUNICATIONS, JSON.stringify(SEED_COMMUNICATIONS));
    localStorage.removeItem(STORAGE_KEYS.BRIDAL_OUTFITS);
    localStorage.removeItem(STORAGE_KEYS.SAVED_LOOKS);
    localStorage.removeItem(STORAGE_KEYS.SKIN_ANALYSES);
    this.generateReturnReminders();
    this.getBridalOutfits();
  }

  // --- Script 11 & 12: On-Site Photography & Field Sales CRM ---
  private static getDefaultPhotos(salonId: string): import('../types').SalonPhoto[] {
    return [
      {
        id: `photo_ext_${salonId}`,
        salonId,
        category: 'EXTERIOR',
        uri: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80',
        date: Date.now() - 5 * 86400000,
        caption: 'نمای بیرونی و تابلو سردر ورودی سالن',
        approvalStatus: salonId === 'salon_main' ? 'OFFICIAL' : 'DEMO',
        isMainCover: true,
        targetDomain: salonId === 'salon_main' ? 'OFFICIAL' : 'DEMO',
      },
      {
        id: `photo_rec_${salonId}`,
        salonId,
        category: 'RECEPTION',
        uri: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
        date: Date.now() - 5 * 86400000,
        caption: 'لابی پذیرش و کانتر ولکام مراجعین',
        approvalStatus: salonId === 'salon_main' ? 'OFFICIAL' : 'PENDING_APPROVAL',
        isMainCover: false,
        targetDomain: salonId === 'salon_main' ? 'OFFICIAL' : 'DEMO',
      },
      {
        id: `photo_int_${salonId}`,
        salonId,
        category: 'SERVICE_AREA',
        uri: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
        date: Date.now() - 5 * 86400000,
        caption: 'استیشن‌های تخصصی و صندلی‌های ارگونومیک',
        approvalStatus: salonId === 'salon_main' ? 'APPROVED' : 'DEMO',
        isMainCover: false,
        targetDomain: salonId === 'salon_main' ? 'OFFICIAL' : 'DEMO',
      },
    ];
  }

  static getAllSalonPhotos(): import('../types').SalonPhoto[] {
    try {
      const data = localStorage.getItem('facecard_salon_photos_v5');
      if (!data) {
        const initial = [
          ...this.getDefaultPhotos('salon_main'),
          ...this.getDefaultPhotos('dir_salon_1'),
        ];
        localStorage.setItem('facecard_salon_photos_v5', JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(data);
    } catch {
      return this.getDefaultPhotos('salon_main');
    }
  }

  static getSalonPhotos(salonId: string = 'salon_main'): import('../types').SalonPhoto[] {
    const all = this.getAllSalonPhotos();
    return all.filter((p) => p.salonId === salonId);
  }

  static saveSalonPhoto(
    photo: Omit<import('../types').SalonPhoto, 'id' | 'date'>
  ): import('../types').SalonPhoto {
    const list = this.getAllSalonPhotos();
    // If new photo is marked isMainCover, unset previous main cover ONLY within the same salonId
    const updatedList = photo.isMainCover
      ? list.map((p) => (p.salonId === photo.salonId ? { ...p, isMainCover: false } : p))
      : list;

    const newPhoto: import('../types').SalonPhoto = {
      ...photo,
      id: `photo_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: Date.now(),
    };
    updatedList.unshift(newPhoto);
    localStorage.setItem('facecard_salon_photos_v5', JSON.stringify(updatedList));
    return newPhoto;
  }

  static updateSalonPhoto(updatedPhoto: import('../types').SalonPhoto): void {
    const list = this.getAllSalonPhotos();
    const mapped = list.map((p) => {
      if (p.id === updatedPhoto.id) return updatedPhoto;
      if (updatedPhoto.isMainCover && p.salonId === updatedPhoto.salonId) {
        return { ...p, isMainCover: false };
      }
      return p;
    });
    localStorage.setItem('facecard_salon_photos_v5', JSON.stringify(mapped));
  }

  static deleteSalonPhoto(photoId: string): void {
    const list = this.getAllSalonPhotos().filter((p) => p.id !== photoId);
    localStorage.setItem('facecard_salon_photos_v5', JSON.stringify(list));
  }

  // --- Field Sales Leads CRM ---
  static getSalesLeads(): import('../types').SalesLead[] {
    const defaultLeads: import('../types').SalesLead[] = [
      {
        id: 'lead_1',
        salonId: 'dir_salon_1',
        salonName: 'سالن زیبایی رویال کلاسیک ونک',
        salonCategory: 'سالن زیبایی زنانه VIP',
        district: 'منطقه ۳',
        neighborhood: 'میدان ونک، خیابان ملاصدرا',
        contactPerson: 'خانم مهندس صادقی',
        phoneNumber: '09121113355',
        assignedVisitorId: 'vis_1',
        assignedVisitorName: 'کامران بهرامی (ویزیتور ارشد منطقه ۳)',
        visitDate: Date.now() - 2 * 86400000,
        status: 'INTERESTED',
        interestLevel: 'HIGH',
        visitorNotes: 'دمو در تبلت به مدیریت سالن ارائه شد. علاقه‌مند به ماژول بازگشت مشتری و پرو لباس عروس.',
        nextFollowUpDate: Date.now() + 2 * 86400000,
        photosCount: 3,
        demoPrepared: true,
        createdAtTimestamp: Date.now() - 7 * 86400000,
      },
      {
        id: 'lead_2',
        salonId: 'dir_salon_2',
        salonName: 'باربرشاپ مدرن دیپلمات جردن',
        salonCategory: 'پیرایشگاه مردانه مدرن',
        district: 'منطقه ۳',
        neighborhood: 'جردن (نلسون ماندلا)',
        contactPerson: 'آقای شریفی',
        phoneNumber: '09122224466',
        assignedVisitorId: 'vis_1',
        assignedVisitorName: 'کامران بهرامی (ویزیتور ارشد منطقه ۳)',
        visitDate: Date.now() - 1 * 86400000,
        status: 'DEMO_PRESENTED',
        interestLevel: 'MEDIUM',
        visitorNotes: 'عکس‌های دکور و استیشن اختصاصی سالن در دمو ثبت شد. در حال هماهنگی با شریک کاری.',
        nextFollowUpDate: Date.now() + 4 * 86400000,
        photosCount: 2,
        demoPrepared: true,
        createdAtTimestamp: Date.now() - 5 * 86400000,
      },
      {
        id: 'lead_3',
        salonId: 'dir_salon_3',
        salonName: 'بیوتی سنتر الهیه فرشته',
        salonCategory: 'مجموعه تخصصی زیبایی و گریم عروس',
        district: 'منطقه ۱',
        neighborhood: 'الهیه و فرشته',
        contactPerson: 'خانم دکتر کیانی',
        phoneNumber: '09123335577',
        assignedVisitorId: 'vis_2',
        assignedVisitorName: 'سارا معتمد (ویزیتور منطقه ۱)',
        visitDate: Date.now() - 4 * 86400000,
        status: 'CONVERTED',
        interestLevel: 'HIGH',
        visitorNotes: 'اشتراک سالانه خریداری شد و ماژول‌های پرسنل و پرو لباس عروس برای سالن کانفیگ شد.',
        photosCount: 5,
        demoPrepared: true,
        createdAtTimestamp: Date.now() - 14 * 86400000,
      },
    ];

    try {
      const data = localStorage.getItem('facecard_sales_leads_v5');
      if (!data) return defaultLeads;
      return JSON.parse(data);
    } catch {
      return defaultLeads;
    }
  }

  static saveSalesLeads(leads: import('../types').SalesLead[]): void {
    localStorage.setItem('facecard_sales_leads_v5', JSON.stringify(leads));
  }

  static addSalesLead(lead: Omit<import('../types').SalesLead, 'id' | 'createdAtTimestamp'>): import('../types').SalesLead {
    const list = this.getSalesLeads();
    const newLead: import('../types').SalesLead = {
      ...lead,
      id: `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAtTimestamp: Date.now(),
    };
    list.unshift(newLead);
    this.saveSalesLeads(list);
    return newLead;
  }

  static updateLeadStatus(leadId: string, status: import('../types').SalesLeadStatus): void {
    const list = this.getSalesLeads();
    const lead = list.find((l) => l.id === leadId);
    if (lead) {
      lead.status = status;
      this.saveSalesLeads(list);
    }
  }

  static getVisitReports(): import('../types').VisitReport[] {
    try {
      const data = localStorage.getItem('facecard_visit_reports_v5');
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveVisitReport(report: Omit<import('../types').VisitReport, 'id' | 'timestamp'>): import('../types').VisitReport {
    const list = this.getVisitReports();
    const newReport: import('../types').VisitReport = {
      ...report,
      id: `vrep_${Date.now()}`,
      timestamp: Date.now(),
    };
    list.unshift(newReport);
    localStorage.setItem('facecard_visit_reports_v5', JSON.stringify(list));
    return newReport;
  }

  // --- Script 10: Tehran Salon Directory ---
  static getDirectorySalons(): import('../types').DirectorySalon[] {
    const defaultDirectory: import('../types').DirectorySalon[] = [
      {
        id: 'dir_salon_1',
        name: 'سالن زیبایی رویال کلاسیک ونک',
        category: 'WOMEN',
        city: 'تهران',
        district: 'منطقه ۳',
        neighborhood: 'میدان ونک، خیابان ملاصدرا',
        address: 'تهران، میدان ونک، خیابان ملاصدرا، پلاک ۵۴، طبقه ۲',
        phoneNumber: '02188001122',
        instagramHandle: '@royal_classic_vanak',
        workingDays: [1, 2, 3, 4, 6],
        openTime: '10:00',
        closeTime: '19:30',
        logoUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=300&q=80',
        description: 'مرکز تخصصی رنگ، مش، میکاپ عروس و پاکسازی پوست در محدوده ونک.',
        dataSource: 'ثبت میدانی ویزیتور فیس‌کارت',
        verificationStatus: 'VERIFIED',
        isVerified: true,
        lastVerificationDate: Date.now() - 10 * 86400000,
        createdAtTimestamp: Date.now() - 60 * 86400000,
      },
      {
        id: 'dir_salon_2',
        name: 'باربرشاپ مدرن دیپلمات جردن',
        category: 'MEN',
        city: 'تهران',
        district: 'منطقه ۳',
        neighborhood: 'جردن (نلسون ماندلا)',
        address: 'تهران، بلوار نلسون ماندلا، نرسیده به میرداماد، برج صبا، طبقه همکف',
        phoneNumber: '02122003344',
        instagramHandle: '@diplomat_barbershop',
        workingDays: [1, 2, 3, 4, 5, 6],
        openTime: '10:00',
        closeTime: '21:00',
        logoUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=300&q=80',
        description: 'پیرایشگاه تخصصی آقایان، اصلاح کلاسیک، فید مدرن و پروتز مو.',
        dataSource: 'ثبت میدانی ویزیتور فیس‌کارت',
        verificationStatus: 'VERIFIED',
        isVerified: true,
        lastVerificationDate: Date.now() - 5 * 86400000,
        createdAtTimestamp: Date.now() - 45 * 86400000,
      },
      {
        id: 'dir_salon_3',
        name: 'بیوتی سنتر الهیه فرشته',
        category: 'WOMEN',
        city: 'تهران',
        district: 'منطقه ۱',
        neighborhood: 'الهیه و فرشته',
        address: 'تهران، خیابان فرشته (شهید فیاضی)، خیابان مریم شرقی، پلاک ۱۸',
        phoneNumber: '02126205566',
        instagramHandle: '@fereshteh_beauty_center',
        workingDays: [1, 2, 3, 4, 6],
        openTime: '10:30',
        closeTime: '20:00',
        logoUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=300&q=80',
        description: 'مجموعه لوکس خدمات عروس، بالیاژ فرانسوی و لاین اسپا و ماساژ.',
        dataSource: 'ثبت اولیه ویزیتور',
        verificationStatus: 'CLAIM_PENDING',
        isVerified: false,
        createdAtTimestamp: Date.now() - 30 * 86400000,
      },
      {
        id: 'dir_salon_4',
        name: 'استودیو پیرایش آقایان پالادیوم زعفرانیه',
        category: 'MEN',
        city: 'تهران',
        district: 'منطقه ۱',
        neighborhood: 'زعفرانیه',
        address: 'تهران، زعفرانیه، خیابان مقدس اردبیلی، مجتمع تجاری پالادیوم، طبقه ۳',
        phoneNumber: '02122667788',
        instagramHandle: '@palladium_grooming',
        workingDays: [1, 2, 3, 4, 5, 6],
        openTime: '10:00',
        closeTime: '22:00',
        logoUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=300&q=80',
        description: 'محیطی لوکس و آرام برای آقایان با سرویس‌های VIP پیرایش و فیشیال.',
        dataSource: 'تاییدیه مالک سالن',
        verificationStatus: 'VERIFIED',
        isVerified: true,
        lastVerificationDate: Date.now() - 12 * 86400000,
        createdAtTimestamp: Date.now() - 20 * 86400000,
      },
      {
        id: 'dir_salon_5',
        name: 'سالن زیبایی و هیر استودیو سعادت‌آباد',
        category: 'WOMEN',
        city: 'تهران',
        district: 'منطقه ۲',
        neighborhood: 'سعادت‌آباد، میدان کاج',
        address: 'تهران، سعادت‌آباد، بالاتر از میدان کاج، نبش خیابان نهم، پلاک ۲۲',
        phoneNumber: '02122119900',
        instagramHandle: '@saadatabad_hair_studio',
        workingDays: [1, 2, 3, 4, 6],
        openTime: '10:00',
        closeTime: '19:00',
        logoUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=300&q=80',
        description: 'لاین تخصصی احیا و صافی مو، پروتئین‌تراپی و اکستنشن مژه.',
        dataSource: 'پیشنهاد دایرکتوری عمومی',
        verificationStatus: 'UNVERIFIED',
        isVerified: false,
        createdAtTimestamp: Date.now() - 10 * 86400000,
      },
    ];

    try {
      const data = localStorage.getItem('facecard_tehran_directory_v5');
      if (!data) {
        localStorage.setItem('facecard_tehran_directory_v5', JSON.stringify(defaultDirectory));
        return defaultDirectory;
      }
      return JSON.parse(data);
    } catch {
      return defaultDirectory;
    }
  }

  static saveDirectorySalons(salons: import('../types').DirectorySalon[]): void {
    localStorage.setItem('facecard_tehran_directory_v5', JSON.stringify(salons));
  }

  static findDuplicateSalons(
    name: string,
    phoneNumber?: string,
    district?: string
  ): import('../types').DirectorySalon[] {
    const normalizedName = name.trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedPhone = (phoneNumber || '').replace(/\D/g, '');
    return this.getDirectorySalons().filter((s) => {
      const sName = s.name.trim().toLowerCase().replace(/\s+/g, ' ');
      const sPhone = (s.phoneNumber || '').replace(/\D/g, '');
      const phoneMatch = normalizedPhone.length >= 7 && sPhone === normalizedPhone;
      const nameMatch =
        normalizedName.length >= 3 &&
        (sName === normalizedName || (sName.includes(normalizedName) && (!district || s.district === district)));
      return phoneMatch || nameMatch;
    });
  }

  static addDirectorySalon(
    salon: Omit<import('../types').DirectorySalon, 'id' | 'createdAtTimestamp' | 'isVerified' | 'verificationStatus'>
  ): { success: boolean; salon?: import('../types').DirectorySalon; duplicates?: import('../types').DirectorySalon[] } {
    const duplicates = this.findDuplicateSalons(salon.name, salon.phoneNumber, salon.district);
    if (duplicates.length > 0) {
      return { success: false, duplicates };
    }
    const list = this.getDirectorySalons();
    const newSalon: import('../types').DirectorySalon = {
      ...salon,
      id: `dir_salon_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      verificationStatus: 'UNVERIFIED',
      isVerified: false,
      createdAtTimestamp: Date.now(),
      updatedAtTimestamp: Date.now(),
    };
    list.unshift(newSalon);
    this.saveDirectorySalons(list);
    return { success: true, salon: newSalon };
  }

  static updateDirectorySalon(updated: import('../types').DirectorySalon): void {
    const list = this.getDirectorySalons();
    const idx = list.findIndex((s) => s.id === updated.id);
    if (idx !== -1) {
      list[idx] = { ...updated, updatedAtTimestamp: Date.now() };
      this.saveDirectorySalons(list);
    }
  }

  static importDirectorySalons(
    rawInput: string,
    format: 'JSON' | 'CSV'
  ): { importedCount: number; skippedDuplicates: number; errors: string[] } {
    const existing = this.getDirectorySalons();
    let importedCount = 0;
    let skippedDuplicates = 0;
    const errors: string[] = [];

    try {
      const candidates: Partial<import('../types').DirectorySalon>[] = [];
      if (format === 'JSON') {
        const parsed = JSON.parse(rawInput);
        if (!Array.isArray(parsed)) {
          return { importedCount: 0, skippedDuplicates: 0, errors: ['فایل JSON باید آرایه‌ای از سالن‌ها باشد.'] };
        }
        candidates.push(...parsed);
      } else {
        const lines = rawInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) {
          return { importedCount: 0, skippedDuplicates: 0, errors: ['فایل CSV باید دارای سرستون و حداقل یک ردیف داده باشد.'] };
        }
        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim());
          const row: Record<string, string> = {};
          headers.forEach((h, idx) => {
            row[h] = cols[idx] || '';
          });
          candidates.push({
            name: row.name || row.salon_name,
            category: (row.category?.toUpperCase() as 'MEN' | 'WOMEN' | 'UNISEX') || 'WOMEN',
            city: row.city || 'تهران',
            district: row.district || 'نامشخص',
            neighborhood: row.neighborhood || '',
            address: row.address || '',
            phoneNumber: row.phone || row.phonenumber || '',
            instagramHandle: row.instagram || row.instagramhandle || '',
            description: row.description || '',
            dataSource: row.datasource || 'ورودی CSV ویزیتور',
          });
        }
      }

      for (const item of candidates) {
        if (!item.name || !item.name.trim()) {
          errors.push('یک ردیف بدون نام سالن نادیده گرفته شد.');
          continue;
        }
        const dups = this.findDuplicateSalons(item.name, item.phoneNumber, item.district);
        if (dups.length > 0) {
          skippedDuplicates++;
          continue;
        }
        const created: import('../types').DirectorySalon = {
          id: `dir_salon_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: item.name.trim(),
          category: item.category === 'MEN' || item.category === 'WOMEN' || item.category === 'UNISEX' ? item.category : 'WOMEN',
          city: item.city || 'تهران',
          district: item.district || 'منطقه نامشخص',
          neighborhood: item.neighborhood || '',
          address: item.address || '',
          phoneNumber: item.phoneNumber || '',
          email: item.email,
          website: item.website,
          instagramHandle: item.instagramHandle,
          workingDays: Array.isArray(item.workingDays) ? item.workingDays : [1, 2, 3, 4, 6],
          openTime: item.openTime || '',
          closeTime: item.closeTime || '',
          logoUrl: item.logoUrl,
          description: item.description || '',
          dataSource: item.dataSource || `ورودی ${format}`,
          verificationStatus: 'UNVERIFIED',
          isVerified: false,
          createdAtTimestamp: Date.now(),
        };
        existing.unshift(created);
        importedCount++;
      }

      this.saveDirectorySalons(existing);
      return { importedCount, skippedDuplicates, errors };
    } catch (err) {
      return { importedCount: 0, skippedDuplicates: 0, errors: [String(err)] };
    }
  }

  static searchDirectorySalons(
    query: string,
    district?: string,
    category?: string
  ): import('../types').DirectorySalon[] {
    const all = this.getDirectorySalons();
    return all.filter((s) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.neighborhood.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q);

      const matchesDistrict = !district || district === 'ALL' || s.district === district;
      const matchesCategory = !category || category === 'ALL' || s.category === category;

      return matchesQuery && matchesDistrict && matchesCategory;
    });
  }

  // --- Isolated Demonstration Workspace (NEVER merged with real facecard_customers_v4) ---
  static getDemoWorkspace(salon: import('../types').DirectorySalon): import('../types').DemoWorkspaceState {
    const key = `facecard_demo_workspace_${salon.id}`;
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      // fall through
    }
    const sampleCustomers: Customer[] = [
      {
        id: `demo_cust_${salon.id}_1`,
        fullName: 'مشتری نمونه ۱ (داده آزمایشی)',
        phoneNumber: '09000000001',
        gender: salon.category === 'MEN' ? 'MEN' : 'WOMEN',
        notes: 'این رکورد صرفاً جهت نمایش دموی قابلیت‌های FaceCard است و در مشتریان واقعی سالن ذخیره نمی‌شود.',
        formulaOrPreferences: 'نمونه ثبت فرمول رنگ / استایل',
        allergies: 'بدون حساسیت ثبت‌شده',
        isVip: true,
        expectedReturnIntervalDays: 21,
        lastVisitTimestamp: Date.now() - 25 * 86400000,
        totalVisitsCount: 4,
        totalSpendTomans: 1200000,
        loyaltyPoints: 120,
        loyaltyTier: 'SILVER',
        photoConsentGiven: false,
        createdAtTimestamp: Date.now() - 60 * 86400000,
        isArchived: false,
      },
      {
        id: `demo_cust_${salon.id}_2`,
        fullName: 'مشتری نمونه ۲ (داده آزمایشی)',
        phoneNumber: '09000000002',
        gender: salon.category === 'MEN' ? 'MEN' : 'WOMEN',
        notes: 'داده نمایشی ایزوله شده در محیط دمو',
        formulaOrPreferences: 'نوبت دوره‌ای منظم',
        allergies: '',
        isVip: false,
        expectedReturnIntervalDays: 30,
        lastVisitTimestamp: Date.now() - 10 * 86400000,
        totalVisitsCount: 2,
        totalSpendTomans: 650000,
        loyaltyPoints: 65,
        loyaltyTier: 'BRONZE',
        photoConsentGiven: false,
        createdAtTimestamp: Date.now() - 30 * 86400000,
        isArchived: false,
      },
    ];
    const workspace: import('../types').DemoWorkspaceState = {
      salonId: salon.id,
      salonName: salon.name,
      isDemoMode: true,
      sampleCustomers,
      enteredAtTimestamp: Date.now(),
    };
    localStorage.setItem(key, JSON.stringify(workspace));
    return workspace;
  }

  static clearDemoWorkspace(salonId: string): void {
    localStorage.removeItem(`facecard_demo_workspace_${salonId}`);
  }
}

