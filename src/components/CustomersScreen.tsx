import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  Phone,
  Instagram,
  Crown,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  X,
  AlertTriangle,
  History,
  FileText,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const CustomersScreen: React.FC<{ onOpenAdd: () => void }> = ({ onOpenAdd }) => {
  const {
    customers,
    visits,
    savedLooks,
    deleteCustomer,
    updateCustomer,
    isRtl,
    t,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'VIP' | 'MEN' | 'WOMEN' | 'OVERDUE'>('ALL');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteSafeguardCustomer, setDeleteSafeguardCustomer] = useState<Customer | null>(null);

  // Filter customers
  const filteredCustomers = customers.filter((c) => {
    if (c.isArchived) return false;
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phoneNumber.includes(searchQuery);

    if (!matchesSearch) return false;

    if (filterType === 'VIP') return c.isVip;
    if (filterType === 'MEN') return c.gender === 'MEN';
    if (filterType === 'WOMEN') return c.gender === 'WOMEN';
    if (filterType === 'OVERDUE') {
      if (!c.lastVisitTimestamp) return false;
      const diffDays = Math.floor((Date.now() - c.lastVisitTimestamp) / (1000 * 60 * 60 * 24));
      return diffDays > c.expectedReturnIntervalDays;
    }
    return true;
  });

  const handleDeleteConfirm = () => {
    if (!deleteSafeguardCustomer) return;
    deleteCustomer(deleteSafeguardCustomer.id);
    if (selectedCustomer?.id === deleteSafeguardCustomer.id) {
      setSelectedCustomer(null);
    }
    setDeleteSafeguardCustomer(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    updateCustomer(editingCustomer);
    if (selectedCustomer?.id === editingCustomer.id) {
      setSelectedCustomer(editingCustomer);
    }
    setEditingCustomer(null);
  };

  const customerVisits = selectedCustomer
    ? visits.filter((v) => v.customerId === selectedCustomer.id)
    : [];
  const customerLooks = selectedCustomer
    ? savedLooks.filter((l) => l.customerId === selectedCustomer.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-rose-500" />
            <span>مدیریت مشتریان و پرونده‌های سالن</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            ثبت اطلاعات تماس، فرمول‌های رنگ، یادداشت‌های فنی و سوابق مراجعات
          </p>
        </div>

        <button
          onClick={onOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition active:scale-95 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t('new_customer')}</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute top-3.5 right-3.5 text-slate-400" />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>فیلتر:</span>
          </span>
          {[
            { id: 'ALL', label: t('all') },
            { id: 'VIP', label: t('vip') },
            { id: 'MEN', label: t('men') },
            { id: 'WOMEN', label: t('women') },
            { id: 'OVERDUE', label: t('overdue') },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilterType(item.id as typeof filterType)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                filterType === item.id
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredCustomers.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 text-sm bg-slate-900/40 rounded-2xl border border-slate-800/60">
            مشتری با این مشخصات یافت نشد.
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const daysSinceLast = customer.lastVisitTimestamp
              ? Math.floor((Date.now() - customer.lastVisitTimestamp) / (1000 * 60 * 60 * 24))
              : null;
            const isOverdue =
              daysSinceLast !== null && daysSinceLast > customer.expectedReturnIntervalDays;

            return (
              <div
                key={customer.id}
                onClick={() => setSelectedCustomer(customer)}
                className={`cursor-pointer bg-slate-900/90 border rounded-2xl p-4 transition hover:border-slate-700 relative overflow-hidden group flex flex-col justify-between ${
                  isOverdue ? 'border-rose-900/50 bg-rose-950/10' : 'border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-700 flex items-center justify-center font-bold text-sm text-slate-200">
                        {customer.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-white group-hover:text-rose-400 transition">
                            {customer.fullName}
                          </h3>
                          {customer.isVip && (
                            <span className="p-0.5 rounded bg-amber-500/20 text-amber-400" title="مشتری VIP">
                              <Crown className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 dir-ltr text-right block">
                          {customer.phoneNumber}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        customer.loyaltyTier === 'VIP'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : customer.loyaltyTier === 'GOLD'
                          ? 'bg-yellow-500/15 text-yellow-300'
                          : customer.loyaltyTier === 'SILVER'
                          ? 'bg-slate-400/20 text-slate-300'
                          : 'bg-orange-950/30 text-orange-400'
                      }`}
                    >
                      {customer.loyaltyTier}
                    </span>
                  </div>

                  {/* Notes snippet */}
                  {customer.notes && (
                    <p className="text-xs text-slate-300 mt-3 line-clamp-1 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                      {customer.notes}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <span>{customer.totalVisitsCount} مراجعه</span>
                    <span>•</span>
                    <span>{new Intl.NumberFormat('fa-IR').format(customer.totalSpendTomans)} ت</span>
                  </div>

                  {daysSinceLast !== null ? (
                    <span className={isOverdue ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                      {daysSinceLast === 0 ? 'امروز' : `${daysSinceLast} روز پیش`}
                    </span>
                  ) : (
                    <span className="text-slate-500">مراجعه اول</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Customer Detail Drawer / Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center font-extrabold text-lg text-white shadow-md">
                  {selectedCustomer.fullName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white">{selectedCustomer.fullName}</h3>
                    {selectedCustomer.isVip && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        <span>VIP</span>
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 dir-ltr text-right block">
                    {selectedCustomer.phoneNumber}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingCustomer(selectedCustomer)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  title="ویرایش اطلاعات"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteSafeguardCustomer(selectedCustomer)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                  title="حذف ایمن مشتری"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Contact Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <a
                href={`tel:${selectedCustomer.phoneNumber}`}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Phone className="w-4 h-4" />
                <span>تماس تلفنی</span>
              </a>
              <a
                href={`https://wa.me/${selectedCustomer.phoneNumber.replace(/^0/, '98')}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <span>واتساپ</span>
              </a>
              <a
                href={`sms:${selectedCustomer.phoneNumber}`}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition col-span-2 sm:col-span-1"
              >
                <span>ارسال پیامک</span>
              </a>
            </div>

            {/* Lifetime Financial & Loyalty Stats */}
            <div className="grid grid-cols-3 gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <div>
                <span className="text-[11px] text-slate-400 block">کل مراجعات</span>
                <span className="text-base font-extrabold text-white">
                  {selectedCustomer.totalVisitsCount} بار
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">مجموع فاکتور</span>
                <span className="text-base font-extrabold text-emerald-400">
                  {new Intl.NumberFormat('fa-IR').format(selectedCustomer.totalSpendTomans)} ت
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">امتیاز باشگاه</span>
                <span className="text-base font-extrabold text-amber-400">
                  {selectedCustomer.loyaltyPoints} امتیاز
                </span>
              </div>
            </div>

            {/* Notes & Technical Formula */}
            <div className="space-y-3">
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
                <span className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-rose-400" />
                  <span>یادداشت‌های تخصصی و فرمول رنگ</span>
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedCustomer.formulaOrPreferences || 'فرمول یا ترجیحات خاصی ثبت نشده است.'}
                </p>
              </div>

              {selectedCustomer.allergies && (
                <div className="bg-rose-950/30 p-3.5 rounded-xl border border-rose-900/50">
                  <span className="text-xs font-bold text-rose-300 block mb-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span>حساسیت‌ها یا تذکرات بهداشتی</span>
                  </span>
                  <p className="text-xs text-rose-200">{selectedCustomer.allergies}</p>
                </div>
              )}
            </div>

            {/* Saved Bridal & Groom Looks */}
            {customerLooks.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>پروهای لباس عروس و داماد ذخیره‌شده</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {customerLooks.map((look) => (
                    <div
                      key={look.id}
                      className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60 p-2 text-center"
                    >
                      <img
                        src={look.processedLookUri}
                        alt={look.outfitTitle}
                        className="w-full h-24 object-cover rounded-lg mb-1"
                      />
                      <span className="text-[11px] font-semibold text-white block line-clamp-1">
                        {look.outfitTitle}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Past Visit History */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <History className="w-3.5 h-3.5 text-blue-400" />
                <span>سوابق مراجعات در پایگاه داده</span>
              </h4>
              {customerVisits.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  هنوز مراجعه ثبت‌شده‌ای برای این مشتری وجود ندارد.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {customerVisits.map((v) => (
                    <div
                      key={v.id}
                      className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-white block">{v.serviceNames.join('، ')}</span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(v.visitTimestamp).toLocaleDateString('fa-IR')} • آرایشگر: {v.staffName}
                        </span>
                      </div>
                      <span className="font-extrabold text-emerald-400">
                        {new Intl.NumberFormat('fa-IR').format(v.totalAmountTomans)} ت
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">ویرایش اطلاعات مشتری</h3>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">نام و نام خانوادگی</label>
                <input
                  type="text"
                  required
                  value={editingCustomer.fullName}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, fullName: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">شماره تماس</label>
                <input
                  type="text"
                  required
                  value={editingCustomer.phoneNumber}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, phoneNumber: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">دوره تخمینی بازگشت (روز)</label>
                <input
                  type="number"
                  min={7}
                  max={90}
                  value={editingCustomer.expectedReturnIntervalDays}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      expectedReturnIntervalDays: Number(e.target.value),
                    })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">یادداشت فنی و فرمول‌ها</label>
                <textarea
                  rows={2}
                  value={editingCustomer.formulaOrPreferences}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      formulaOrPreferences: e.target.value,
                    })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="vip_edit"
                  checked={editingCustomer.isVip}
                  onChange={(e) =>
                    setEditingCustomer({ ...editingCustomer, isVip: e.target.checked })
                  }
                  className="w-4 h-4 accent-rose-600 rounded"
                />
                <label htmlFor="vip_edit" className="text-xs text-slate-300">
                  مشتری ویژه (VIP)
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-950/40"
              >
                ذخیره تغییرات
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Safeguard Confirmation Modal */}
      {deleteSafeguardCustomer && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-900/40 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-500">
              <ShieldCheck className="w-6 h-6 text-rose-400" />
              <h3 className="font-bold text-base text-white">محافظت از یکپارچگی سوابق</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              آیا از حذف یا بایگانی مشتری <strong className="text-white">{deleteSafeguardCustomer.fullName}</strong> اطمینان دارید؟
            </p>
            <p className="text-[11px] text-slate-400 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              طبق استانداردهای حسابداری سالن، در صورت وجود سوابق مراجعه یا فاکتور مالی، اطلاعات حذف قطعی
              نمی‌شوند بلکه به آرشیو امن منتقل خواهند شد تا تراز مالی دست‌نخورده باقی بماند.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteSafeguardCustomer(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium"
              >
                انصراف
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/50"
              >
                تأیید و اعمال
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
