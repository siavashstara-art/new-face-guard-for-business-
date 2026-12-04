import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Appointment } from '../types';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Plus,
  CheckCircle2,
  CalendarDays,
  X,
  AlertCircle,
  Scissors,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const AppointmentsScreen: React.FC<{ onOpenBooking: () => void }> = ({ onOpenBooking }) => {
  const {
    appointments,
    updateAppointmentStatus,
    rescheduleAppointment,
    completeAppointment,
    isRtl,
    t,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0); // 0 = Today, 1 = Tomorrow, etc.

  // Reschedule modal state
  const [reschedulingAppt, setReschedulingAppt] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleTime, setRescheduleTime] = useState<string>('12:00');

  // Complete appointment modal state
  const [completingAppt, setCompletingAppt] = useState<Appointment | null>(null);
  const [billAmount, setBillAmount] = useState<number>(350000);
  const [staffName, setStaffName] = useState<string>('مدیریت سالن');
  const [notes, setNotes] = useState<string>('');

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + selectedDayOffset);
  const targetDateStr = targetDate.toDateString();

  const filteredAppointments = appointments.filter((appt) => {
    const apptDate = new Date(appt.startTimeTimestamp).toDateString();
    const matchesDay = apptDate === targetDateStr;

    if (!matchesDay) return false;
    if (filterStatus === 'ALL') return true;
    return appt.status === filterStatus;
  });

  const handleStartReschedule = (appt: Appointment) => {
    setReschedulingAppt(appt);
    const d = new Date(appt.startTimeTimestamp);
    setRescheduleDate(d.toISOString().split('T')[0]);
    setRescheduleTime(
      `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    );
  };

  const handleFinishReschedule = () => {
    if (!reschedulingAppt) return;
    const [year, month, day] = rescheduleDate.split('-').map(Number);
    const [hours, minutes] = rescheduleTime.split(':').map(Number);
    const newTimestamp = new Date(year, month - 1, day, hours, minutes).getTime();
    rescheduleAppointment(
      reschedulingAppt.id,
      newTimestamp,
      reschedulingAppt.estimatedDurationMinutes
    );
    setReschedulingAppt(null);
  };

  const handleStartComplete = (appt: Appointment) => {
    setCompletingAppt(appt);
    setBillAmount(350000);
    setStaffName(appt.staffName || 'مدیریت سالن');
    setNotes(appt.notes || '');
  };

  const handleFinishComplete = () => {
    if (!completingAppt) return;
    completeAppointment(completingAppt.id, billAmount, staffName, notes);
    setCompletingAppt(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-rose-500" />
            <span>مدیریت نوبت‌ها و جدول زمان‌بندی</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            برنامه‌ریزی، تغییر ساعت، تأیید و صدور فاکتور تکمیل مراجعه
          </p>
        </div>

        <button
          onClick={onOpenBooking}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('new_appointment')}</span>
        </button>
      </div>

      {/* Date Navigation Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedDayOffset((prev) => prev - 1)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="روز قبل"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 font-bold text-sm text-white flex items-center gap-2 min-w-44 justify-center">
            <CalendarDays className="w-4 h-4 text-rose-400" />
            <span>
              {targetDate.toLocaleDateString(isRtl ? 'fa-IR' : 'en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
          <button
            onClick={() => setSelectedDayOffset((prev) => prev + 1)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="روز بعد"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {selectedDayOffset !== 0 && (
            <button
              onClick={() => setSelectedDayOffset(0)}
              className="text-xs text-rose-400 hover:underline px-2"
            >
              بازگشت به امروز
            </button>
          )}
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'همه' },
            { id: 'SCHEDULED', label: 'برنامه‌ریزی‌شده' },
            { id: 'CONFIRMED', label: 'تأییدشده' },
            { id: 'COMPLETED', label: 'تکمیل‌شده' },
            { id: 'CANCELLED', label: 'لغوشده' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilterStatus(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                filterStatus === item.id
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments Timeline Grid */}
      <div className="space-y-3">
        {filteredAppointments.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm bg-slate-900/40 rounded-2xl border border-slate-800/60">
            هیچ نوبتی در این تاریخ ثبت نشده است. با دکمه «نوبت جدید» می‌توانید رزرو نمایید.
          </div>
        ) : (
          filteredAppointments.map((appt) => {
            const timeStr = new Date(appt.startTimeTimestamp).toLocaleTimeString(
              isRtl ? 'fa-IR' : 'en-US',
              { hour: '2-digit', minute: '2-digit' }
            );

            return (
              <div
                key={appt.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 text-center shrink-0">
                    <Clock className="w-4 h-4 mx-auto mb-1" />
                    <span className="font-extrabold text-sm block">{timeStr}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {appt.estimatedDurationMinutes} دقیقه
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-white">{appt.customerName}</h3>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                          appt.status === 'CONFIRMED'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : appt.status === 'COMPLETED'
                            ? 'bg-blue-500/20 text-blue-400'
                            : appt.status === 'CANCELLED'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {appt.status === 'CONFIRMED'
                          ? 'تأیید شده'
                          : appt.status === 'COMPLETED'
                          ? 'مراجعه تکمیل شد'
                          : appt.status === 'CANCELLED'
                          ? 'لغو شد'
                          : 'در انتظار تأیید'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="dir-ltr text-right">{appt.customerPhone}</span>
                      <span>•</span>
                      <span>آرایشگر: {appt.staffName}</span>
                    </div>

                    <p className="text-xs text-slate-300 font-medium pt-1">
                      خدمات انتخابی: {appt.serviceNames.join(' + ')}
                    </p>

                    {appt.notes && (
                      <p className="text-[11px] text-slate-400 italic bg-slate-950/60 px-2 py-1 rounded border border-slate-800/80 inline-block mt-1">
                        یادداشت: {appt.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 self-end md:self-center">
                  {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
                    <>
                      {appt.status !== 'CONFIRMED' && (
                        <button
                          onClick={() => updateAppointmentStatus(appt.id, 'CONFIRMED')}
                          className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-semibold border border-emerald-500/30 transition flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>تأیید</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleStartReschedule(appt)}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
                      >
                        تغییر ساعت
                      </button>

                      <button
                        onClick={() => handleStartComplete(appt)}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-blue-950/40"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>تکمیل مراجعه</span>
                      </button>

                      <button
                        onClick={() => updateAppointmentStatus(appt.id, 'CANCELLED')}
                        title="لغو نوبت"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Reschedule Modal */}
      {reschedulingAppt && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">تغییر زمان نوبت</h3>
              <button
                onClick={() => setReschedulingAppt(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              تغییر زمان نوبت برای: <strong className="text-white">{reschedulingAppt.customerName}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">تاریخ جدید</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">ساعت شروع</label>
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setReschedulingAppt(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                انصراف
              </button>
              <button
                onClick={handleFinishReschedule}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40"
              >
                تأیید ساعت جدید
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Appointment Modal */}
      {completingAppt && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">تکمیل مراجعه و ثبت در سوابق مالی</h3>
              <button
                onClick={() => setCompletingAppt(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">مشتری</label>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold text-white">
                  {completingAppt.customerName}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  مبلغ فاکتور دریافت شده (تومان)
                </label>
                <input
                  type="number"
                  value={billAmount}
                  onChange={(e) => setBillAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-emerald-400 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">آرایشگر / متخصص</label>
                <input
                  type="text"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">یادداشت فنی / فرمول رنگ استفاده‌شده</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: فید ۳ میل، شامپو ضدشوره، رنگساژ بژ..."
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCompletingAppt(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                انصراف
              </button>
              <button
                onClick={handleFinishComplete}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40"
              >
                ثبت فاکتور در پایگاه داده
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
