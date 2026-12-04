import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CalendarPlus,
  Scissors,
  UserCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  ChevronLeft,
  User,
  Sparkles,
} from 'lucide-react';

export const BookingWizardModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const {
    customers,
    services,
    staff,
    createAppointment,
    addCustomer,
    isRtl,
    t,
  } = useApp();

  const [step, setStep] = useState<number>(1);

  // Form State
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([services[0]?.id || '']);
  const [selectedStaffId, setSelectedStaffId] = useState<string>(staff[0]?.id || '');

  const [bookingDate, setBookingDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [bookingTime, setBookingTime] = useState<string>('14:00');
  const [bookingNotes, setBookingNotes] = useState<string>('');

  const [bookingError, setBookingError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Compute total duration and price
  const selectedServices = services.filter((s) => selectedServiceIds.includes(s.id));
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0) || 45;
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.priceTomans, 0);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleFinishBooking = () => {
    setBookingError(null);

    let customerId = selectedCustomerId;
    let customerName = '';
    let customerPhone = '';

    if (isNewCustomer) {
      if (!newCustName || !newCustPhone) {
        setBookingError('لطفاً نام و شماره تماس مشتری جدید را وارد فرمایید.');
        return;
      }
      const newCust = addCustomer({
        fullName: newCustName,
        phoneNumber: newCustPhone,
        gender: 'UNISEX',
        notes: '',
        formulaOrPreferences: '',
        allergies: '',
        isVip: false,
        expectedReturnIntervalDays: 21,
        lastVisitTimestamp: null,
        totalVisitsCount: 0,
        totalSpendTomans: 0,
        loyaltyPoints: 0,
        loyaltyTier: 'BRONZE',
        photoConsentGiven: false,
        isArchived: false,
      });
      customerId = newCust.id;
      customerName = newCust.fullName;
      customerPhone = newCust.phoneNumber;
    } else {
      const cust = customers.find((c) => c.id === selectedCustomerId);
      if (cust) {
        customerName = cust.fullName;
        customerPhone = cust.phoneNumber;
      }
    }

    const assignedStaff = staff.find((s) => s.id === selectedStaffId) || staff[0];

    const [year, month, day] = bookingDate.split('-').map(Number);
    const [hours, minutes] = bookingTime.split(':').map(Number);
    const startTimestamp = new Date(year, month - 1, day, hours, minutes).getTime();

    const result = createAppointment({
      customerId,
      customerName,
      customerPhone,
      staffId: assignedStaff.id,
      staffName: assignedStaff.fullName,
      serviceIds: selectedServices.map((s) => s.id),
      serviceNames: selectedServices.map((s) => s.name),
      startTimeTimestamp: startTimestamp,
      estimatedDurationMinutes: totalDuration,
      status: 'CONFIRMED',
      notes: bookingNotes,
    });

    if (!result.success) {
      setBookingError(result.error || 'تداخل زمانی در رزرو نوبت وجود دارد.');
    } else {
      onClose();
      // Reset
      setStep(1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-rose-500" />
            <h3 className="font-bold text-base text-white">ثبت هوشمند نوبت جدید سالن</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between text-xs text-slate-400 px-2">
          <span className={step >= 1 ? 'text-rose-400 font-bold' : ''}>۱. مشتری</span>
          <span>•</span>
          <span className={step >= 2 ? 'text-rose-400 font-bold' : ''}>۲. خدمات</span>
          <span>•</span>
          <span className={step >= 3 ? 'text-rose-400 font-bold' : ''}>۳. آرایشگر و زمان</span>
        </div>

        {bookingError && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        {/* STEP 1: Customer Selection */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold">انتخاب مشتری:</span>
              <button
                type="button"
                onClick={() => setIsNewCustomer(!isNewCustomer)}
                className="text-xs text-rose-400 hover:underline"
              >
                {isNewCustomer ? 'انتخاب از لیست مشتریان موجود' : '+ ثبت سریع مشتری جدید'}
              </button>
            </div>

            {isNewCustomer ? (
              <div className="space-y-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    required
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    placeholder="مثال: کیوان سلیمی"
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">شماره همراه</label>
                  <input
                    type="text"
                    required
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    placeholder="0912..."
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>
            ) : (
              <div>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} — {c.phoneNumber}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Service Selection */}
        {step === 2 && (
          <div className="space-y-3">
            <span className="text-xs text-slate-300 font-semibold block">
              انتخاب خدمات (امکان انتخاب همزمان چند خدمت):
            </span>

            <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
              {services.map((srv) => {
                const isSelected = selectedServiceIds.includes(srv.id);
                return (
                  <div
                    key={srv.id}
                    onClick={() => toggleService(srv.id)}
                    className={`cursor-pointer p-3 rounded-xl border flex items-center justify-between transition ${
                      isSelected
                        ? 'border-rose-500 bg-rose-500/10'
                        : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs text-white">{srv.name}</h4>
                      <span className="text-[11px] text-slate-400">
                        {srv.durationMinutes} دقیقه
                      </span>
                    </div>
                    <span className="font-extrabold text-xs text-emerald-400">
                      {new Intl.NumberFormat('fa-IR').format(srv.priceTomans)} ت
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between text-xs">
              <span className="text-slate-400">مجموع زمان: {totalDuration} دقیقه</span>
              <span className="font-extrabold text-emerald-400">
                مجموع هزینه: {new Intl.NumberFormat('fa-IR').format(totalPrice)} تومان
              </span>
            </div>
          </div>
        )}

        {/* STEP 3: Staff & Timing */}
        {step === 3 && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">انتخاب آرایشگر / متخصص</label>
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.jobTitle})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">تاریخ نوبت</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">ساعت شروع</label>
                <input
                  type="time"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">یادداشت نوبت (اختیاری)</label>
              <input
                type="text"
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                placeholder="توضیحات تکمیلی..."
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          {step > 1 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition"
            >
              <ChevronRight className="w-4 h-4" />
              <span>مرحله قبل</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              انصراف
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 shadow-lg shadow-rose-950/40 transition"
            >
              <span>مرحله بعد</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinishBooking}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40 transition"
            >
              تأیید و ثبت نهایی
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
