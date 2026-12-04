import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Customer,
  ServiceItem,
  StaffMember,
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
  RolePermissions,
  BackupData,
  Language,
} from '../types';
import { FaceCardStorageEngine } from '../db/storage';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  isRtl: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  viewMode: 'phone' | 'expanded';
  setViewMode: (mode: 'phone' | 'expanded') => void;

  // Active Role
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  permissions: RolePermissions;

  // State
  customers: Customer[];
  services: ServiceItem[];
  staff: StaffMember[];
  appointments: Appointment[];
  visits: Visit[];
  reminders: ReturnReminder[];
  communications: CommunicationLog[];
  profile: SalonProfile;
  metrics: DashboardMetrics;

  // Bridal & Groom
  outfits: BridalGroomOutfit[];
  savedLooks: SavedLook[];
  saveLook: (look: Omit<SavedLook, 'id' | 'savedTimestamp'>) => SavedLook;
  deleteSavedLook: (id: string) => void;

  // Perfect Capabilities
  perfectConfig: PerfectModuleConfig;
  updatePerfectConfig: (config: PerfectModuleConfig) => void;
  skinAnalyses: SkinAnalysisResult[];
  saveSkinAnalysis: (analysis: Omit<SkinAnalysisResult, 'id' | 'timestamp'>) => SkinAnalysisResult;
  hairColors: HairColorPreset[];

  // Actions
  refreshData: () => void;
  addCustomer: (data: Omit<Customer, 'id' | 'createdAtTimestamp'>) => Customer;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => { success: boolean; message: string };

  addService: (data: Omit<ServiceItem, 'id'>) => ServiceItem;
  updateService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;

  addStaff: (data: Omit<StaffMember, 'id' | 'createdAtTimestamp'>) => StaffMember;
  updateStaff: (staff: StaffMember) => void;
  toggleStaffActive: (id: string) => void;

  createAppointment: (data: Omit<Appointment, 'id' | 'createdAtTimestamp'>) => {
    success: boolean;
    appointment?: Appointment;
    error?: string;
  };
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  rescheduleAppointment: (
    id: string,
    newTimestamp: number,
    durationMinutes: number
  ) => { success: boolean; error?: string };
  completeAppointment: (
    id: string,
    totalBillTomans: number,
    staffName: string,
    notes: string
  ) => Visit | null;

  updateReminderStatus: (
    id: string,
    status: ReturnReminder['status'],
    channel: ReturnReminder['channel'],
    notes: string
  ) => void;
  logCommunication: (
    log: Omit<CommunicationLog, 'id' | 'timestamp'>
  ) => CommunicationLog;

  updateProfile: (profile: SalonProfile) => void;
  resetDatabase: () => void;
  exportBackup: () => BackupData;
  restoreBackup: (data: BackupData) => { success: boolean; message: string };

  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | null>(null);

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  fa: {
    app_title: 'فیس‌کارت',
    app_subtitle: 'پلتفرم جامع مدیریت سالن، استایل و بازگشت مشتری',
    dashboard: 'داشبورد',
    customers: 'مشتریان',
    appointments: 'نوبت‌ها',
    staff: 'پرسنل و نوبت‌دهی',
    services: 'خدمات و قیمت',
    returns: 'ارتباطات و بازگشت',
    bridal: 'پرو عروس و داماد',
    perfect: 'فناوری هوشمند Perfect',
    profile: 'پروفایل سالن',
    sales: 'ویزیتور و دایرکتوری تهران',
    owner_portal: 'پورتال مالک و اشتراک',
    settlement: 'کمیسیون و تسویه پرسنل',
    explorer: 'کد و معماری اندروید',
    total_customers: 'مشتریان فعال',
    today_appointments: 'نوبت‌های امروز',
    completed_visits: 'مراجعات انجام‌شده',
    overdue_returns: 'نیازمند پیگیری',
    today_revenue: 'درآمد ثبت‌شده امروز',
    weekly_revenue: 'درآمد ۷ روز اخیر',
    monthly_revenue: 'درآمد ۳۰ روز اخیر',
    new_customer: 'مشتری جدید',
    new_appointment: 'نوبت جدید',
    new_service: 'خدمت جدید',
    search_placeholder: 'جستجوی نام یا شماره تماس...',
    all: 'همه',
    vip: 'ویژه (VIP)',
    men: 'آقایان',
    women: 'بانوان',
    overdue: 'گذشته از موعد بازگشت',
    call: 'تماس تلفنی',
    whatsapp: 'پیام واتساپ',
    sms: 'ارسال پیامک',
    cancel: 'انصراف',
    save: 'ذخیره',
    confirm: 'تأیید',
    delete: 'حذف',
    back: 'بازگشت',
    days_ago: 'روز پیش',
    days_cycle: 'دوره تخمینی بازگشت: {days} روز',
    status_pending: 'در انتظار پیگیری',
    status_contacted: 'پیگیری انجام شد',
    status_booked: 'نوبت جدید ثبت شد',
    status_dismissed: 'صرف‌نظر شد',
  },
  en: {
    app_title: 'FaceCard',
    app_subtitle: 'Salon Operations & Customer Return Engine',
    dashboard: 'Dashboard',
    customers: 'Customers',
    appointments: 'Appointments',
    staff: 'Staff & Roster',
    services: 'Services & Pricing',
    returns: 'Comms & Returns',
    bridal: 'Bridal & Groom',
    perfect: 'Perfect Tech',
    profile: 'Salon Profile',
    sales: 'Visitor & Tehran Directory',
    owner_portal: 'Owner Portal & Plans',
    settlement: 'Staff Commission & Settlement',
    explorer: 'Android Architecture',
    total_customers: 'Active Customers',
    today_appointments: "Today's Appointments",
    completed_visits: 'Completed Visits',
    overdue_returns: 'Overdue Returns',
    today_revenue: "Today's Revenue",
    weekly_revenue: 'Last 7 Days Revenue',
    monthly_revenue: 'Last 30 Days Revenue',
    new_customer: 'New Customer',
    new_appointment: 'New Appointment',
    new_service: 'New Service',
    search_placeholder: 'Search name or phone number...',
    all: 'All',
    vip: 'VIP',
    men: 'Men',
    women: 'Women',
    overdue: 'Overdue for Return',
    call: 'Call Client',
    whatsapp: 'WhatsApp',
    sms: 'Send SMS',
    cancel: 'Cancel',
    save: 'Save',
    confirm: 'Confirm',
    delete: 'Delete',
    back: 'Back',
    days_ago: 'days ago',
    days_cycle: 'Return cycle: {days} days',
    status_pending: 'Pending',
    status_contacted: 'Contacted',
    status_booked: 'Re-booked',
    status_dismissed: 'Dismissed',
  },
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('fa');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [viewMode, setViewMode] = useState<'phone' | 'expanded'>('expanded');
  const [activeRole, setActiveRoleState] = useState<UserRole>('OWNER');

  // Database state
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [reminders, setReminders] = useState<ReturnReminder[]>([]);
  const [communications, setCommunications] = useState<CommunicationLog[]>([]);
  const [profile, setProfile] = useState<SalonProfile>(FaceCardStorageEngine.getProfile());
  const [metrics, setMetrics] = useState<DashboardMetrics>(FaceCardStorageEngine.getDashboardMetrics());

  // Bridal & Groom
  const [outfits, setOutfits] = useState<BridalGroomOutfit[]>([]);
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>([]);

  // Perfect Capabilities
  const [perfectConfig, setPerfectConfig] = useState<PerfectModuleConfig>(
    FaceCardStorageEngine.getPerfectConfig()
  );
  const [skinAnalyses, setSkinAnalyses] = useState<SkinAnalysisResult[]>([]);
  const hairColors = FaceCardStorageEngine.getHairColorPresets();

  const refreshData = useCallback(() => {
    FaceCardStorageEngine.initDatabase();
    setCustomers(FaceCardStorageEngine.getCustomers());
    setServices(FaceCardStorageEngine.getServices());
    setStaff(FaceCardStorageEngine.getStaff());
    setAppointments(FaceCardStorageEngine.getAppointments());
    setVisits(FaceCardStorageEngine.getVisits());
    setReminders(FaceCardStorageEngine.generateReturnReminders());
    setCommunications(FaceCardStorageEngine.getCommunications());
    setProfile(FaceCardStorageEngine.getProfile());
    setMetrics(FaceCardStorageEngine.getDashboardMetrics());
    setOutfits(FaceCardStorageEngine.getBridalOutfits());
    setSavedLooks(FaceCardStorageEngine.getSavedLooks());
    setPerfectConfig(FaceCardStorageEngine.getPerfectConfig());
    setSkinAnalyses(FaceCardStorageEngine.getSkinAnalyses());
    setActiveRoleState(FaceCardStorageEngine.getActiveRole());
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  };

  const isRtl = language === 'fa';

  const t = (key: string): string => {
    return TRANSLATIONS[language][key] || key;
  };

  const setActiveRole = (role: UserRole) => {
    FaceCardStorageEngine.setActiveRole(role);
    setActiveRoleState(role);
  };

  const permissions = FaceCardStorageEngine.getPermissions();

  // Actions
  const addCustomer = (data: Omit<Customer, 'id' | 'createdAtTimestamp'>) => {
    const created = FaceCardStorageEngine.addCustomer(data);
    refreshData();
    return created;
  };

  const updateCustomer = (customer: Customer) => {
    FaceCardStorageEngine.updateCustomer(customer);
    refreshData();
  };

  const deleteCustomer = (id: string) => {
    const res = FaceCardStorageEngine.deleteCustomerSafely(id);
    refreshData();
    return res;
  };

  const addService = (data: Omit<ServiceItem, 'id'>) => {
    const created = FaceCardStorageEngine.addService(data);
    refreshData();
    return created;
  };

  const updateService = (service: ServiceItem) => {
    FaceCardStorageEngine.updateService(service);
    refreshData();
  };

  const deleteService = (id: string) => {
    FaceCardStorageEngine.deleteService(id);
    refreshData();
  };

  const addStaff = (data: Omit<StaffMember, 'id' | 'createdAtTimestamp'>) => {
    const created = FaceCardStorageEngine.addStaff(data);
    refreshData();
    return created;
  };

  const updateStaff = (s: StaffMember) => {
    FaceCardStorageEngine.updateStaff(s);
    refreshData();
  };

  const toggleStaffActive = (id: string) => {
    FaceCardStorageEngine.toggleStaffActive(id);
    refreshData();
  };

  const createAppointment = (data: Omit<Appointment, 'id' | 'createdAtTimestamp'>) => {
    const res = FaceCardStorageEngine.createAppointment(data);
    refreshData();
    return res;
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    FaceCardStorageEngine.updateAppointmentStatus(id, status);
    refreshData();
  };

  const rescheduleAppointment = (id: string, newTimestamp: number, durationMinutes: number) => {
    const res = FaceCardStorageEngine.rescheduleAppointment(id, newTimestamp, durationMinutes);
    refreshData();
    return res;
  };

  const completeAppointment = (
    id: string,
    totalBillTomans: number,
    staffName: string,
    notes: string
  ) => {
    const visit = FaceCardStorageEngine.completeAppointment(id, totalBillTomans, staffName, notes);
    refreshData();
    return visit;
  };

  const updateReminderStatus = (
    id: string,
    status: ReturnReminder['status'],
    channel: ReturnReminder['channel'],
    notes: string
  ) => {
    FaceCardStorageEngine.updateReminderStatus(id, status, channel, notes);
    refreshData();
  };

  const logCommunication = (log: Omit<CommunicationLog, 'id' | 'timestamp'>) => {
    const item = FaceCardStorageEngine.logCommunication(log);
    refreshData();
    return item;
  };

  const updateProfile = (prof: SalonProfile) => {
    FaceCardStorageEngine.saveProfile(prof);
    refreshData();
  };

  const resetDatabase = () => {
    FaceCardStorageEngine.resetToSeedData();
    refreshData();
  };

  const exportBackup = () => {
    return FaceCardStorageEngine.exportFullBackup();
  };

  const restoreBackup = (data: BackupData) => {
    const res = FaceCardStorageEngine.restoreBackup(data);
    refreshData();
    return res;
  };

  // Bridal Actions
  const saveLook = (look: Omit<SavedLook, 'id' | 'savedTimestamp'>) => {
    const created = FaceCardStorageEngine.saveLook(look);
    refreshData();
    return created;
  };

  const deleteSavedLook = (id: string) => {
    FaceCardStorageEngine.deleteSavedLook(id);
    refreshData();
  };

  // Perfect Actions
  const updatePerfectConfig = (config: PerfectModuleConfig) => {
    FaceCardStorageEngine.savePerfectConfig(config);
    setPerfectConfig(config);
  };

  const saveSkinAnalysis = (analysis: Omit<SkinAnalysisResult, 'id' | 'timestamp'>) => {
    const created = FaceCardStorageEngine.saveSkinAnalysis(analysis);
    refreshData();
    return created;
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        isRtl,
        activeTab,
        setActiveTab,
        viewMode,
        setViewMode,
        activeRole,
        setActiveRole,
        permissions,
        customers,
        services,
        staff,
        appointments,
        visits,
        reminders,
        communications,
        profile,
        metrics,
        outfits,
        savedLooks,
        saveLook,
        deleteSavedLook,
        perfectConfig,
        updatePerfectConfig,
        skinAnalyses,
        saveSkinAnalysis,
        hairColors,
        refreshData,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addService,
        updateService,
        deleteService,
        addStaff,
        updateStaff,
        toggleStaffActive,
        createAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        completeAppointment,
        updateReminderStatus,
        logCommunication,
        updateProfile,
        resetDatabase,
        exportBackup,
        restoreBackup,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
