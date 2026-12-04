import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ServiceItem, ServiceCategory } from '../types';
import {
  Scissors,
  Plus,
  Clock,
  Trash2,
  Edit2,
  Check,
  X,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

export const ServicesScreen: React.FC = () => {
  const { services, addService, updateService, deleteService, isRtl, t } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<ServiceCategory>('HAIR');
  const [formDuration, setFormDuration] = useState(45);
  const [formPrice, setFormPrice] = useState(350000);
  const [formDescription, setFormDescription] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);

  const categories: { id: string; label: string }[] = [
    { id: 'ALL', label: 'همه خدمات' },
    { id: 'HAIR', label: 'مو و استایل' },
    { id: 'BEARD_FACIAL', label: 'اصلاح ریش و صورت' },
    { id: 'COLORING', label: 'رنگ، مش و لایت' },
    { id: 'SKINCARE', label: 'فیشیال و پوست' },
    { id: 'PACKAGE', label: 'پکیج‌های VIP' },
  ];

  const filteredServices = services.filter((s) => {
    if (selectedCategory === 'ALL') return true;
    return s.category === selectedCategory;
  });

  const handleOpenAdd = () => {
    setFormName('');
    setFormCategory('HAIR');
    setFormDuration(45);
    setFormPrice(350000);
    setFormDescription('');
    setFormIsActive(true);
    setIsAddingNew(true);
  };

  const handleOpenEdit = (s: ServiceItem) => {
    setEditingService(s);
    setFormName(s.name);
    setFormCategory(s.category);
    setFormDuration(s.durationMinutes);
    setFormPrice(s.priceTomans);
    setFormDescription(s.description);
    setFormIsActive(s.isActive);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAddingNew) {
      addService({
        name: formName,
        category: formCategory,
        durationMinutes: formDuration,
        priceTomans: formPrice,
        description: formDescription,
        isActive: formIsActive,
      });
      setIsAddingNew(false);
    } else if (editingService) {
      updateService({
        ...editingService,
        name: formName,
        category: formCategory,
        durationMinutes: formDuration,
        priceTomans: formPrice,
        description: formDescription,
        isActive: formIsActive,
      });
      setEditingService(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-rose-500" />
            <span>منوی خدمات و جدول قیمت‌ها</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            تعریف خدمات، مدت زمان تقریبی نوبت و نرخ مصوب سالن
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('new_service')}</span>
        </button>
      </div>

      {/* Categories Bar */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/80 p-2 rounded-2xl border border-slate-800">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
              selectedCategory === c.id
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            className={`bg-slate-900/90 border rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition hover:border-slate-700 ${
              service.isActive ? 'border-slate-800' : 'border-slate-800/40 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-base text-white">{service.name}</h3>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    service.isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {service.isActive ? 'فعال در نوبت‌دهی' : 'غیرفعال'}
                </span>
              </div>

              {service.description && (
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {service.description}
                </p>
              )}

              <div className="flex items-center gap-3 mt-4 text-xs">
                <span className="flex items-center gap-1 text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                  <Clock className="w-3.5 h-3.5 text-rose-400" />
                  <span>{service.durationMinutes} دقیقه</span>
                </span>
                <span className="font-extrabold text-emerald-400 text-sm">
                  {new Intl.NumberFormat(isRtl ? 'fa-IR' : 'en-US').format(service.priceTomans)} تومان
                </span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <button
                onClick={() =>
                  updateService({ ...service, isActive: !service.isActive })
                }
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
              >
                {service.isActive ? (
                  <>
                    <ToggleRight className="w-5 h-5 text-emerald-400" />
                    <span>فعال</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-5 h-5 text-slate-500" />
                    <span>غیرفعال</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(service)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  title="ویرایش خدمت"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteService(service.id)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                  title="حذف خدمت"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Service Modal */}
      {(isAddingNew || editingService) && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">
                {isAddingNew ? 'تعریف خدمت جدید' : 'ویرایش خدمت'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingService(null);
                }}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">عنوان خدمت</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="مثال: پاکسازی VIP صورت..."
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">دسته‌بندی</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as ServiceCategory)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="HAIR">مو و استایل</option>
                  <option value="BEARD_FACIAL">اصلاح ریش و صورت</option>
                  <option value="COLORING">رنگ، مش و لایت</option>
                  <option value="SKINCARE">فیشیال و پوست</option>
                  <option value="PACKAGE">پکیج VIP</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">مدت زمان (دقیقه)</label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">قیمت (تومان)</label>
                  <input
                    type="number"
                    step={10000}
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-emerald-400 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">توضیحات مختصر</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="مواد مصرفی، ویژگی‌ها..."
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="srv_active"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 accent-rose-600 rounded"
                />
                <label htmlFor="srv_active" className="text-xs text-slate-300">
                  این خدمت فعال است و در لیست رزرو نوبت نمایش داده شود.
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingService(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40"
              >
                ذخیره خدمت
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
