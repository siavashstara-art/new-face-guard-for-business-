import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { FaceCardStorageEngine } from '../db/storage';
import {
  DirectorySalon,
  SalonPhoto,
  SalesLead,
  SalonPhotoCategory,
  DemoWorkspaceState,
} from '../types';
import {
  Building2,
  Camera,
  MapPin,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Phone,
  Instagram,
  Sparkles,
  Eye,
  FileText,
  Upload,
  Calendar,
  ChevronRight,
  TrendingUp,
  Star,
  Trash2,
  ShieldCheck,
  Briefcase,
  AlertTriangle,
  LogOut,
  FileSpreadsheet,
  Users,
} from 'lucide-react';

export const SalesVisitorScreen: React.FC = () => {
  const { setActiveTab } = useApp();

  const [activeSection, setActiveSection] = useState<'directory' | 'photography' | 'crm' | 'demo_preview'>('directory');

  // Tehran Directory State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'MEN' | 'WOMEN'>('ALL');
  const [salons, setSalons] = useState<DirectorySalon[]>(() => FaceCardStorageEngine.getDirectorySalons());
  const [selectedSalonForDemo, setSelectedSalonForDemo] = useState<DirectorySalon | null>(
    () => FaceCardStorageEngine.getDirectorySalons()[0] || null
  );

  // Add / Import Directory Salon Modals
  const [isAddSalonOpen, setIsAddSalonOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importFormat, setImportFormat] = useState<'CSV' | 'JSON'>('CSV');
  const [importText, setImportText] = useState(
    'name,category,district,neighborhood,address,phone,instagram\nسالن تست نیاوران,WOMEN,منطقه ۱,نیاوران,تهران نیاوران خیابان باهنر پلاک ۱۲,02122801234,@niavaran_beauty'
  );
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [newSalonForm, setNewSalonForm] = useState({
    name: '',
    category: 'WOMEN' as 'MEN' | 'WOMEN' | 'UNISEX',
    district: 'منطقه ۳',
    neighborhood: '',
    address: '',
    phoneNumber: '',
    instagramHandle: '',
    openTime: '',
    closeTime: '',
    description: '',
  });
  const [addSalonFeedback, setAddSalonFeedback] = useState<string | null>(null);

  // Salon-Isolated Photography State (reloaded cleanly whenever selectedSalonForDemo changes!)
  const activeSalonId = selectedSalonForDemo?.id || 'salon_main';
  const [photos, setPhotos] = useState<SalonPhoto[]>(() => FaceCardStorageEngine.getSalonPhotos(activeSalonId));
  const [selectedPhotoCategory, setSelectedPhotoCategory] = useState<SalonPhotoCategory>('EXTERIOR');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);

  // Isolated Demo Workspace State (NEVER mixed with real customers)
  const [demoWorkspace, setDemoWorkspace] = useState<DemoWorkspaceState | null>(null);

  useEffect(() => {
    setPhotos(FaceCardStorageEngine.getSalonPhotos(activeSalonId));
    if (selectedSalonForDemo && activeSection === 'demo_preview') {
      setDemoWorkspace(FaceCardStorageEngine.getDemoWorkspace(selectedSalonForDemo));
    }
  }, [activeSalonId, selectedSalonForDemo, activeSection]);

  // CRM & Leads State
  const [leads, setLeads] = useState<SalesLead[]>(() => FaceCardStorageEngine.getSalesLeads());
  const [selectedLead, setSelectedLead] = useState<SalesLead | null>(null);
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('ALL');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [reportForm, setReportForm] = useState({
    outcome: 'ارائه موفقیت‌آمیز دمو و ابراز تمایل اولیه',
    ownerFeedback: 'مدیر سالن از بخش فرمول رنگ مو و یادآوری خودکار مشتریان استقبال کرد.',
    questionsAsked: 'آیا امکان تایید عکس‌ها قبل از نمایش عمومی وجود دارد؟',
    requestedFeatures: 'گالری رسمی تایید شده توسط مالک',
    objections: 'نیاز به بررسی تعرفه پلن حرفه‌ای',
    agreedNextAction: 'ثبت درخواست مالکیت در پورتال مالک سالن',
  });

  const tehranDistricts = [
    'ALL',
    'منطقه ۱',
    'منطقه ۲',
    'منطقه ۳',
    'منطقه ۴',
    'منطقه ۵',
    'منطقه ۶',
    'منطقه ۷',
  ];

  const filteredSalons = salons.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.neighborhood.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q);
    const matchesDistrict = selectedDistrict === 'ALL' || s.district === selectedDistrict;
    const matchesCat = selectedCategory === 'ALL' || s.category === selectedCategory;
    return matchesQ && matchesDistrict && matchesCat;
  });

  const filteredLeads = leads.filter((l) => {
    if (leadStatusFilter === 'ALL') return true;
    return l.status === leadStatusFilter;
  });

  const photoCategories: { id: SalonPhotoCategory; labelFa: string }[] = [
    { id: 'EXTERIOR', labelFa: 'نمای بیرونی و تابلو سردر' },
    { id: 'ENTRANCE', labelFa: 'ورودی سالن' },
    { id: 'RECEPTION', labelFa: 'کانتر پذیرش' },
    { id: 'SERVICE_AREA', labelFa: 'استیشن‌ها و صندلی‌ها' },
    { id: 'DECORATION', labelFa: 'دکوراسیون داخلی' },
    { id: 'INTERIOR', labelFa: 'فضای عمومی' },
    { id: 'OTHER', labelFa: 'سایر بخش‌ها' },
  ];

  const handleAddDirectorySalon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSalonForm.name.trim()) return;
    const res = FaceCardStorageEngine.addDirectorySalon({
      name: newSalonForm.name,
      category: newSalonForm.category,
      city: 'تهران',
      district: newSalonForm.district,
      neighborhood: newSalonForm.neighborhood,
      address: newSalonForm.address,
      phoneNumber: newSalonForm.phoneNumber,
      instagramHandle: newSalonForm.instagramHandle,
      workingDays: [1, 2, 3, 4, 6],
      openTime: newSalonForm.openTime,
      closeTime: newSalonForm.closeTime,
      description: newSalonForm.description,
      dataSource: 'ثبت دستی ویزیتور میدانی',
    });
    if (!res.success && res.duplicates) {
      setAddSalonFeedback(
        `سالن مشابهی با نام «${res.duplicates[0].name}» در دایرکتوری موجود است (پیشگیری از تکرار).`
      );
      return;
    }
    setSalons(FaceCardStorageEngine.getDirectorySalons());
    setIsAddSalonOpen(false);
    setAddSalonFeedback(null);
    if (res.salon) setSelectedSalonForDemo(res.salon);
  };

  const handleImportDirectory = () => {
    const res = FaceCardStorageEngine.importDirectorySalons(importText, importFormat);
    setSalons(FaceCardStorageEngine.getDirectorySalons());
    setImportFeedback(
      `${res.importedCount} سالن جدید اضافه شد • ${res.skippedDuplicates} مورد تکراری نادیده گرفته شد${
        res.errors.length ? ` • خطاها: ${res.errors.join(' | ')}` : ''
      }`
    );
  };

  // Add captured/uploaded photo strictly scoped to activeSalonId & DEMO domain
  const handleAddPhoto = () => {
    const samplePhotos = [
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80',
    ];
    const pickedUri = photoUrlInput.trim() || samplePhotos[Math.floor(Math.random() * samplePhotos.length)];

    FaceCardStorageEngine.saveSalonPhoto({
      salonId: activeSalonId,
      category: selectedPhotoCategory,
      uri: pickedUri,
      caption: photoCaption.trim() || 'عکس ثبت‌شده در ویزیت میدانی',
      approvalStatus: 'DEMO',
      isMainCover: photos.length === 0,
      targetDomain: 'DEMO',
    });

    setPhotos(FaceCardStorageEngine.getSalonPhotos(activeSalonId));
    setPhotoCaption('');
    setPhotoUrlInput('');
    setIsCapturing(false);
  };

  const handleSetMainCover = (photoId: string) => {
    const target = photos.find((p) => p.id === photoId);
    if (!target) return;
    FaceCardStorageEngine.updateSalonPhoto({ ...target, isMainCover: true });
    setPhotos(FaceCardStorageEngine.getSalonPhotos(activeSalonId));
  };

  const handleDeletePhoto = (photoId: string) => {
    FaceCardStorageEngine.deleteSalonPhoto(photoId);
    setPhotos(FaceCardStorageEngine.getSalonPhotos(activeSalonId));
  };

  const handleEnterDemo = (salon: DirectorySalon) => {
    setSelectedSalonForDemo(salon);
    setDemoWorkspace(FaceCardStorageEngine.getDemoWorkspace(salon));
    setActiveSection('demo_preview');
  };

  const handleExitDemoSafely = () => {
    setDemoWorkspace(null);
    setActiveSection('directory');
  };

  const handleSubmitVisitReport = () => {
    if (!selectedLead) return;

    FaceCardStorageEngine.saveVisitReport({
      leadId: selectedLead.id,
      salonId: selectedLead.salonId,
      salonName: selectedLead.salonName,
      visitorId: selectedLead.assignedVisitorId,
      visitorName: selectedLead.assignedVisitorName,
      visitOutcome: reportForm.outcome,
      ownerFeedback: reportForm.ownerFeedback,
      questionsAsked: reportForm.questionsAsked,
      requestedFeatures: reportForm.requestedFeatures,
      objections: reportForm.objections,
      agreedNextAction: reportForm.agreedNextAction,
      nextFollowUpDate: Date.now() + 3 * 86400000,
    });

    FaceCardStorageEngine.updateLeadStatus(selectedLead.id, 'DEMO_PRESENTED');
    setLeads(FaceCardStorageEngine.getSalesLeads());
    setIsReportModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Sub-Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-950/30">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white">سامانه ویزیتور و دایرکتوری سالن‌های تهران</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded">
                  اسکریپت ۱۰، ۱۱ و ۱۲
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                جستجوی سالن، عکاسی میدانی ایزوله و ارائه دموی اختصاصی با جداسازی کامل از داده‌های واقعی
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs overflow-x-auto">
            <button
              onClick={() => setActiveSection('directory')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'directory' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>یافتن سالن (۱۰)</span>
            </button>
            <button
              onClick={() => setActiveSection('photography')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'photography' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>عکاسی میدانی (۱۱)</span>
            </button>
            <button
              onClick={() => setActiveSection('crm')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'crm' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>CRM ویزیتور (۱۲)</span>
            </button>
            <button
              onClick={() => selectedSalonForDemo && handleEnterDemo(selectedSalonForDemo)}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'demo_preview' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>حالت دمو</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: TEHRAN SALON DIRECTORY (SCRIPT 10) */}
      {activeSection === 'directory' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-slate-900/90 p-4 rounded-xl border border-slate-800">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input
                type="text"
                placeholder="جستجوی نام سالن، محله، خیابان..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="ALL">همه مناطق تهران</option>
                {tehranDistricts.slice(1).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'ALL' | 'MEN' | 'WOMEN')}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="ALL">همه دسته‌بندی‌ها</option>
                <option value="WOMEN">سالن زیبایی بانوان</option>
                <option value="MEN">پیرایشگاه آقایان</option>
              </select>
            </div>
            <button
              onClick={() => setIsAddSalonOpen(!isAddSalonOpen)}
              className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>افزودن سالن</span>
            </button>
            <button
              onClick={() => setIsImportOpen(!isImportOpen)}
              className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-bold flex items-center justify-center gap-1.5"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>ورودی CSV / JSON</span>
            </button>
          </div>

          {isAddSalonOpen && (
            <form onSubmit={handleAddDirectorySalon} className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 space-y-3 text-xs">
              <h3 className="font-bold text-white">ثبت سالن جدید در دایرکتوری (با تشخیص تکراری و بدون ساخت داده جعلی)</h3>
              {addSalonFeedback && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  {addSalonFeedback}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="نام سالن *"
                  value={newSalonForm.name}
                  onChange={(e) => setNewSalonForm({ ...newSalonForm, name: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
                <select
                  value={newSalonForm.category}
                  onChange={(e) => setNewSalonForm({ ...newSalonForm, category: e.target.value as 'MEN' | 'WOMEN' | 'UNISEX' })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="WOMEN">سالن زیبایی بانوان</option>
                  <option value="MEN">پیرایشگاه آقایان</option>
                  <option value="UNISEX">یونیسکس</option>
                </select>
                <input
                  placeholder="منطقه (مثلاً منطقه ۱)"
                  value={newSalonForm.district}
                  onChange={(e) => setNewSalonForm({ ...newSalonForm, district: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
                <input
                  placeholder="محله"
                  value={newSalonForm.neighborhood}
                  onChange={(e) => setNewSalonForm({ ...newSalonForm, neighborhood: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
                <input
                  placeholder="تلفن (در صورت موجود بودن)"
                  value={newSalonForm.phoneNumber}
                  onChange={(e) => setNewSalonForm({ ...newSalonForm, phoneNumber: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
                <input
                  placeholder="اینستاگرام (اختیاری)"
                  value={newSalonForm.instagramHandle}
                  onChange={(e) => setNewSalonForm({ ...newSalonForm, instagramHandle: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <input
                placeholder="نشانی (در صورت موجود بودن)"
                value={newSalonForm.address}
                onChange={(e) => setNewSalonForm({ ...newSalonForm, address: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddSalonOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">
                  بستن
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-600 text-white font-bold">
                  ثبت با برچسب تاییدنشده
                </button>
              </div>
            </form>
          )}

          {isImportOpen && (
            <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white">ورود گروهی دایرکتوری از CSV یا JSON</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setImportFormat('CSV')}
                    className={`px-2.5 py-1 rounded ${importFormat === 'CSV' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                  >
                    CSV
                  </button>
                  <button
                    onClick={() => setImportFormat('JSON')}
                    className={`px-2.5 py-1 rounded ${importFormat === 'JSON' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                  >
                    JSON
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 font-mono text-[11px]"
              />
              {importFeedback && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  {importFeedback}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button onClick={() => setIsImportOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">
                  بستن
                </button>
                <button onClick={handleImportDirectory} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold">
                  اجرای ایمپورت و بررسی تکراری
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSalons.map((salon) => (
              <div
                key={salon.id}
                className={`bg-slate-900 border rounded-2xl p-4 transition flex flex-col justify-between ${
                  selectedSalonForDemo?.id === salon.id
                    ? 'border-cyan-500 ring-1 ring-cyan-500/50 shadow-lg shadow-cyan-950/20'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={salon.logoUrl || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=150&q=80'}
                        alt={salon.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-white">{salon.name}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {salon.category === 'WOMEN' ? 'بانوان' : salon.category === 'MEN' ? 'آقایان' : 'یونیسکس'}
                          </span>
                          <span className="text-[10px] text-cyan-400 font-medium">{salon.district}</span>
                        </div>
                      </div>
                    </div>

                    {salon.isVerified ? (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        تایید شده
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        <Clock className="w-3 h-3" />
                        تایید نشده (عمومی)
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                    {salon.description || 'توضیحات کسب‌وکار هنوز ثبت نشده است.'}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-400 border-t border-slate-800/80 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">{salon.address || 'نشانی ثبت نشده'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="font-mono text-slate-300">{salon.phoneNumber || 'شماره تماس ثبت نشده'}</span>
                    </div>
                    {salon.instagramHandle && (
                      <div className="flex items-center gap-1.5">
                        <Instagram className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span className="text-pink-300 font-mono text-[11px]">{salon.instagramHandle}</span>
                      </div>
                    )}
                    <div className="text-[10px] text-slate-500 pt-1">
                      منبع داده: {salon.dataSource || 'دایرکتوری عمومی'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2">
                  <button
                    onClick={() => handleEnterDemo(salon)}
                    className="flex-1 py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>تولید دموی اختصاصی</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedSalonForDemo(salon);
                      setActiveSection('photography');
                    }}
                    title="عکاسی حضوری برای این سالن"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                  >
                    <Camera className="w-4 h-4 text-cyan-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: ON-SITE PHOTOGRAPHY (SCRIPT 11 - Isolated per salonId) */}
      {activeSection === 'photography' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">عکاسی میدانی اختصاصی سالن (ایزوله‌شده به شناسه سالن)</h2>
                {selectedSalonForDemo && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {selectedSalonForDemo.name}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                عکس‌های ثبت‌شده توسط ویزیتور با برچسب «دمو» ذخیره می‌شوند و تا زمان تایید مالک سالن، در پروفایل رسمی منتشر نخواهند شد.
              </p>
            </div>

            <button
              onClick={() => setIsCapturing(!isCapturing)}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-cyan-950/30"
            >
              <Camera className="w-4 h-4" />
              <span>{isCapturing ? 'بستن فرم عکاسی' : 'ثبت عکس جدید برای این سالن'}</span>
            </button>
          </div>

          {isCapturing && (
            <div className="bg-slate-900/95 border border-cyan-500/40 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>ثبت تصویر برای «{selectedSalonForDemo?.name}»</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">دسته‌بندی بخش:</label>
                  <select
                    value={selectedPhotoCategory}
                    onChange={(e) => setSelectedPhotoCategory(e.target.value as SalonPhotoCategory)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                  >
                    {photoCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.labelFa}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">توضیحات تصویر:</label>
                  <input
                    type="text"
                    placeholder="مثال: استیشن‌های لاین رنگ"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">آدرس تصویر (URL یا شبیه‌ساز دوربین):</label>
                <input
                  type="text"
                  placeholder="https://... یا خالی بگذارید"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setIsCapturing(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs">
                  انصراف
                </button>
                <button onClick={handleAddPhoto} className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ذخیره در گالری دموی این سالن</span>
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
                <div className="relative aspect-video bg-slate-950 overflow-hidden">
                  <img src={photo.uri} alt={photo.caption || 'Salon Photo'} className="w-full h-full object-cover" />
                  {photo.isMainCover && (
                    <span className="absolute top-2 right-2 bg-rose-600/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3 fill-white" />
                      کاور دمو
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 bg-slate-950/80 text-slate-300 text-[10px] px-2 py-0.5 rounded">
                    {photoCategories.find((c) => c.id === photo.category)?.labelFa || photo.category}
                  </span>
                </div>

                <div className="p-3.5 space-y-3">
                  <p className="text-xs text-slate-200 line-clamp-1 font-medium">{photo.caption || 'عکس ثبت‌شده'}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>وضعیت: {photo.approvalStatus}</span>
                    <span>{new Date(photo.date).toLocaleDateString('fa-IR')}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                    {!photo.isMainCover && (
                      <button
                        onClick={() => handleSetMainCover(photo.id)}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-medium"
                      >
                        تنظیم به عنوان کاور دمو
                      </button>
                    )}
                    <button
                      onClick={() => handleDeletePhoto(photo.id)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: CRM & SALES LEADS (SCRIPT 12) */}
      {activeSection === 'crm' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400 block mb-1">ویزیتور مسئول</span>
              <span className="text-sm font-bold text-white">کامران بهرامی</span>
              <span className="text-[10px] text-cyan-400 block mt-0.5">منطقه ۳ و ۱ تهران</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400 block mb-1">تعداد کل سرنخ‌ها</span>
              <span className="text-xl font-bold text-slate-100">{leads.length} سالن</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400 block mb-1">دمو ارائه شده</span>
              <span className="text-xl font-bold text-amber-400">
                {leads.filter((l) => l.status === 'DEMO_PRESENTED' || l.status === 'INTERESTED').length} سالن
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400 block mb-1">تبدیل شده</span>
              <span className="text-xl font-bold text-emerald-400">
                {leads.filter((l) => l.status === 'CONVERTED').length} سالن
              </span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-slate-400 shrink-0">فیلتر وضعیت:</span>
              {['ALL', 'INTERESTED', 'DEMO_PRESENTED', 'CONVERTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setLeadStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg transition ${
                    leadStatusFilter === st ? 'bg-cyan-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st === 'ALL' ? 'همه' : st === 'INTERESTED' ? 'علاقه‌مند' : st === 'DEMO_PRESENTED' ? 'دمو ارائه شده' : 'تبدیل شده'}
                </button>
              ))}
            </div>
            <span className="text-slate-400 text-[11px]">نمایش {filteredLeads.length} رکورد</span>
          </div>

          <div className="space-y-3">
            {filteredLeads.map((lead) => (
              <div key={lead.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-white">{lead.salonName}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {lead.district} - {lead.neighborhood}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                      <span>طرف مذاکره: <strong className="text-slate-200">{lead.contactPerson}</strong></span>
                      <span className="font-mono text-slate-300">{lead.phoneNumber}</span>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-lg font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {lead.status}
                  </span>
                </div>

                <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60">
                  {lead.visitorNotes}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
                  <span className="text-slate-400 text-[11px]">تاریخ آخرین ویزیت: {new Date(lead.visitDate).toLocaleDateString('fa-IR')}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedLead(lead);
                        setIsReportModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600/20 text-cyan-300 text-xs font-medium border border-cyan-500/30 flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>ثبت گزارش ویزیت</span>
                    </button>
                    <button
                      onClick={() => {
                        const matched = salons.find((s) => s.id === lead.salonId || s.name === lead.salonName) || salons[0];
                        if (matched) handleEnterDemo(matched);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>مشاهده دمو</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {isReportModalOpen && selectedLead && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white">گزارش رسمی ویزیت حضوری سالن</h3>
                  <button onClick={() => setIsReportModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                </div>
                <div className="space-y-3 text-xs">
                  <input
                    type="text"
                    value={reportForm.outcome}
                    onChange={(e) => setReportForm({ ...reportForm, outcome: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                    placeholder="نتیجه کلی جلسه"
                  />
                  <textarea
                    rows={2}
                    value={reportForm.ownerFeedback}
                    onChange={(e) => setReportForm({ ...reportForm, ownerFeedback: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100"
                    placeholder="بازخورد مالک سالن"
                  />
                  <input
                    type="text"
                    value={reportForm.agreedNextAction}
                    onChange={(e) => setReportForm({ ...reportForm, agreedNextAction: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
                    placeholder="اقدام بعدی مورد توافق"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                  <button onClick={() => setIsReportModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs">
                    انصراف
                  </button>
                  <button onClick={handleSubmitVisitReport} className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold">
                    ثبت در CRM
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: ISOLATED DEMONSTRATION MODE PREVIEW */}
      {activeSection === 'demo_preview' && selectedSalonForDemo && (
        <div className="space-y-4">
          {/* Explicit Demonstration Mode Safety Banner */}
          <div className="bg-amber-950/40 border border-amber-500/40 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h3 className="font-bold text-sm text-amber-200">
                  حالت نمایشی دمو (Demonstration Mode) — کاملاً ایزوله از داده‌های واقعی
                </h3>
                <p className="text-xs text-amber-100/80 mt-0.5">
                  اطلاعات مشتریان نمونه در این صفحه با مشتریان واقعی ادغام نمی‌شود. انتخاب این سالن در دمو به معنای احراز مالکیت نیست.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleExitDemoSafely}
                className="text-xs px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5 text-amber-400" />
                <span>خروج از حالت دمو</span>
              </button>
              <button
                onClick={() => setActiveTab('owner_portal')}
                className="text-xs px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>درخواست مالکیت توسط مدیر سالن</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative h-64 sm:h-72 w-full bg-slate-950 overflow-hidden">
              <img
                src={
                  photos.find((p) => p.isMainCover)?.uri ||
                  selectedSalonForDemo.logoUrl ||
                  'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80'
                }
                alt="Salon Cover"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-5 right-5 left-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedSalonForDemo.logoUrl || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=200&q=80'}
                    alt="Logo"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-white/80 shadow-lg"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-extrabold text-white">{selectedSalonForDemo.name}</h2>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950">
                        پیش‌نمایش دمو
                      </span>
                      {!selectedSalonForDemo.isVerified && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800/90 text-amber-300 border border-amber-400/40">
                          اطلاعات تاییدنشده دایرکتوری
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-rose-400" />
                      <span>{selectedSalonForDemo.address || 'نشانی در دایرکتوری ثبت نشده'}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold mb-2">
                    <Clock className="w-4 h-4" />
                    <span>ساعات کاری</span>
                  </div>
                  <p className="text-sm font-bold text-white">
                    {selectedSalonForDemo.openTime && selectedSalonForDemo.closeTime
                      ? `${selectedSalonForDemo.openTime} الی ${selectedSalonForDemo.closeTime}`
                      : 'ثبت نشده (نیاز به تایید مالک)'}
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-2 text-rose-400 text-xs font-bold mb-2">
                    <Camera className="w-4 h-4" />
                    <span>تصاویر دموی این سالن</span>
                  </div>
                  <p className="text-sm font-bold text-white">{photos.length} تصویر ایزوله‌شده</p>
                  <span className="text-[11px] text-slate-400 block mt-1">منتشر در پروفایل رسمی فقط پس از تایید مالک</span>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold mb-2">
                    <Users className="w-4 h-4" />
                    <span>مشتریان نمونه دمو (آزمایشی)</span>
                  </div>
                  <p className="text-sm font-bold text-white">
                    {demoWorkspace?.sampleCustomers.length || 0} رکورد نمونه مجزا
                  </p>
                  <span className="text-[11px] text-slate-400 block mt-1">جدا از جدول مشتریان واقعی سالن</span>
                </div>
              </div>

              {/* Photo Strip */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 mb-3">تصاویر ثبت‌شده برای {selectedSalonForDemo.name}:</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.slice(0, 4).map((p) => (
                    <div key={p.id} className="relative aspect-video rounded-xl overflow-hidden border border-slate-800">
                      <img src={p.uri} alt={p.caption} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 bg-black/75 text-[9px] text-slate-200 px-1.5 py-0.5 rounded">
                        {p.caption || 'تصویر دمو'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
