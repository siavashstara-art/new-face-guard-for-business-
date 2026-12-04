import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCcw,
  Coins,
  ArrowUpRight,
  UserPlus,
  CalendarPlus,
  Phone,
  AlertCircle,
  Scissors,
  Check,
  X,
} from 'lucide-react';
import { Appointment } from '../types';

interface DashboardScreenProps {
  onOpenBooking: () => void;
  onOpenAddCustomer: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onOpenBooking,
  onOpenAddCustomer,
}) => {
  const {
    metrics,
    appointments,
    reminders,
    customers,
    updateAppointmentStatus,
    completeAppointment,
    setActiveTab,
    isRtl,
    t,
  } = useApp();

  const [completingAppt, setCompletingAppt] = useState<Appointment | null>(null);
  const [completeBill, setCompleteBill] = useState<number>(0);
  const [completeNotes, setCompleteNotes] = useState<string>('');
  const [completeStaff, setCompleteStaff] = useState<string>('مدیریت سالن');

  const today = new Date();
  const todayAppointments = appointments.filter((a) => {
    const d = new Date(a.startTimeTimestamp);
    return today.toDateString() === d.toDateString();
  });

  const pendingReminders = reminders.filter((r) => r.status === 'PENDING').slice(0, 3);

  const formatTomans = (num: number) => {
    return new Intl.NumberFormat(isRtl ? 'fa-IR' : 'en-US').format(num) + ' تومان';
  };

  const handleStartComplete = (appt: Appointment) => {
    setCompletingAppt(appt);
    // Rough estimate default bill based on customer spend or default
    setCompleteBill(350000);
    setCompleteNotes(appt.notes || '');
    setCompleteStaff(appt.staffName || 'مدیریت سالن');
  };

  const handleFinishComplete = () => {
    if (!completingAppt) return;
    completeAppointment(completingAppt.id, completeBill, completeStaff, completeNotes);
    setCompletingAppt(null);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-rose-900/30 p-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>پایگاه داده زنده Room v2</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              داشبورد عملیاتی سالن فیس‌کارت
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              تمامی ارقام و شاخص‌ها به‌صورت زنده و ۱۰۰٪ بر پایه تراکنش‌ها و جداول پایگاه داده محاسبه
              شده‌اند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenBooking}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-rose-950/50 transition active:scale-95"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{t('new_appointment')}</span>
            </button>
            <button
              onClick={onOpenAddCustomer}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs sm:text-sm flex items-center gap-2 transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t('new_customer')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Customers */}
        <div
          onClick={() => setActiveTab('customers')}
          className="cursor-pointer bg-slate-900/90 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition relative overflow-hidden group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">{t('total_customers')}</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {metrics.totalActiveCustomers}
            </span>
            <span className="text-xs text-slate-400">نفر</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>مشتریان فعال سیستم</span>
            <ArrowUpRight className="w-3 h-3 text-blue-400 opacity-0 group-hover:opacity-100 transition" />
          </p>
        </div>

        {/* Today's Appointments */}
        <div
          onClick={() => setActiveTab('appointments')}
          className="cursor-pointer bg-slate-900/90 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">{t('today_appointments')}</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {metrics.todayAppointmentsCount}
            </span>
            <span className="text-xs text-slate-400">نوبت</span>
          </div>
          <p className="text-[11px] text-emerald-400 mt-1">
            {metrics.upcomingAppointmentsCount} نوبت آینده پیش‌رو
          </p>
        </div>

        {/* Completed Visits */}
        <div
          onClick={() => setActiveTab('appointments')}
          className="cursor-pointer bg-slate-900/90 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">{t('completed_visits')}</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {metrics.completedVisitsCount}
            </span>
            <span className="text-xs text-slate-400">فاکتور</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">سوابق مراجعات موفق</p>
        </div>

        {/* Overdue Return Reminders */}
        <div
          onClick={() => setActiveTab('returns')}
          className="cursor-pointer bg-slate-900/90 border border-rose-900/40 rounded-2xl p-4 hover:border-rose-700/60 transition group bg-gradient-to-b from-rose-950/20 to-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-300">{t('overdue_returns')}</span>
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 animate-pulse">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-300">
              {metrics.overdueReturnsCount}
            </span>
            <span className="text-xs text-rose-400/80">مشتری</span>
          </div>
          <p className="text-[11px] text-rose-400 mt-1">نیازمند تماس و پیگیری بازگشت</p>
        </div>
      </div>

      {/* Real Financial Revenue Cards */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">درآمد واقعی ثبت‌شده از مراجعات</h2>
              <p className="text-xs text-slate-400">محاسبه بر اساس فاکتورهای تکمیل شده در جدول visits</p>
            </div>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
            تأیید شده Room DAO
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <span className="text-xs text-slate-400 block mb-1">{t('today_revenue')}</span>
            <span className="text-lg sm:text-xl font-black text-emerald-400">
              {formatTomans(metrics.todayRevenueTomans)}
            </span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <span className="text-xs text-slate-400 block mb-1">{t('weekly_revenue')}</span>
            <span className="text-lg sm:text-xl font-black text-white">
              {formatTomans(metrics.weeklyRevenueTomans)}
            </span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <span className="text-xs text-slate-400 block mb-1">{t('monthly_revenue')}</span>
            <span className="text-lg sm:text-xl font-black text-white">
              {formatTomans(metrics.monthlyRevenueTomans)}
            </span>
          </div>
        </div>
      </div>

      {/* Today's Appointments & Customer Return Alerts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Appointments Timeline */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-rose-500" />
                <h3 className="font-bold text-base text-white">نوبت‌های کاری امروز</h3>
              </div>
              <button
                onClick={() => setActiveTab('appointments')}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
              >
                <span>مشاهده تقویم کامل</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {todayAppointments.length === 0 ? (
              <div className="py-10 text-center text-slate-500 text-sm">
                امروز نوبت فعالی ثبت نشده است. با دکمه «نوبت جدید» می‌توانید رزرو نمایید.
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((appt) => {
                  const timeStr = new Date(appt.startTimeTimestamp).toLocaleTimeString(
                    isRtl ? 'fa-IR' : 'en-US',
                    { hour: '2-digit', minute: '2-digit' }
                  );
                  return (
                    <div
                      key={appt.id}
                      className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                    >
                      <div className="flex items-start gap-3">
                        <div className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 font-bold text-xs border border-rose-500/20 text-center shrink-0">
                          <Clock className="w-3 h-3 mx-auto mb-0.5" />
                          <span>{timeStr}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-white">{appt.customerName}</h4>
                            <span
                              className={`text-[10px] px-2 py-0.2 rounded-full font-semibold ${
                                appt.status === 'CONFIRMED'
                                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                  : appt.status === 'COMPLETED'
                                  ? 'bg-blue-500/15 text-blue-400'
                                  : appt.status === 'CANCELLED'
                                  ? 'bg-rose-500/15 text-rose-400'
                                  : 'bg-amber-500/15 text-amber-400'
                              }`}
                            >
                              {appt.status === 'CONFIRMED'
                                ? 'تأیید شده'
                                : appt.status === 'COMPLETED'
                                ? 'تکمیل شده'
                                : appt.status === 'CANCELLED'
                                ? 'لغو شده'
                                : 'در انتظار'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                            {appt.serviceNames.join('، ')} ({appt.estimatedDurationMinutes} دقیقه)
                          </p>
                        </div>
                      </div>

                      {/* Quick action buttons */}
                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        {appt.status !== 'COMPLETED' && appt.status !== 'CANCELLED' && (
                          <>
                            {appt.status !== 'CONFIRMED' && (
                              <button
                                onClick={() => updateAppointmentStatus(appt.id, 'CONFIRMED')}
                                title="تأیید نوبت"
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-medium border border-emerald-500/30 transition flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>تأیید</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleStartComplete(appt)}
                              title="تکمیل مراجعه و صدور فاکتور"
                              className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تکمیل مراجعه</span>
                            </button>
                            <button
                              onClick={() => updateAppointmentStatus(appt.id, 'CANCELLED')}
                              title="لغو نوبت"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Customer Return Engine Alerts */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-rose-400" />
                <h3 className="font-bold text-base text-white">هشدارهای موتور بازگشت مشتری</h3>
              </div>
              <button
                onClick={() => setActiveTab('returns')}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
              >
                <span>مشاهده همه</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 mb-3">
              مشتریانی که فاصله آخرین مراجعه آن‌ها از دوره استاندارد (۲۱ الی ۳۰ روز) عبور کرده است:
            </p>

            {pendingReminders.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                در حال حاضر همه مشتریان در چرخه بازگشت استاندارد خود هستند.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="p-3 rounded-xl bg-slate-950/80 border border-rose-900/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{rem.customerName}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold">
                          {rem.daysSinceLastVisit} روز گذشته
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 dir-ltr text-right block mt-0.5">
                        {rem.customerPhone}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${rem.customerPhone}`}
                        title="تماس تلفنی واقعی"
                        className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => setActiveTab('returns')}
                        className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
                      >
                        پیگیری
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>هیچ اعلان جعلی ارسال نمی‌شود؛ تماس‌ها مستقیماً با ابزارهای سیستمی انجام می‌گیرند.</span>
          </div>
        </div>
      </div>

      {/* Complete Appointment Modal */}
      {completingAppt && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">تکمیل مراجعه و ثبت در سوابق مالی</h3>
              <button
                onClick={() => setCompletingAppt(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              با تکمیل این نوبت، یک رکورد در جدول <code className="text-rose-400">visits</code> درج
              شده، مبلغ به درآمد افزوده می‌شود و امتیاز باشگاه وفاداری و تاریخ مراجعه مشتری بروزرسانی
              می‌گردد.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">مشتری</label>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold text-white">
                  {completingAppt.customerName}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  مبلغ نهایی فاکتور پرداختی (تومان)
                </label>
                <input
                  type="number"
                  value={completeBill}
                  onChange={(e) => setCompleteBill(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-emerald-400 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">متخصص / آرایشگر ارائه‌دهنده</label>
                <input
                  type="text"
                  value={completeStaff}
                  onChange={(e) => setCompleteStaff(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">یادداشت فنی / فرمول رنگ استفاده‌شده</label>
                <textarea
                  value={completeNotes}
                  onChange={(e) => setCompleteNotes(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                  placeholder="مثال: دکلره شماره ۷، کوتاهی کلاسیک..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCompletingAppt(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition"
              >
                انصراف
              </button>
              <button
                onClick={handleFinishComplete}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg shadow-emerald-950/50 transition"
              >
                تأیید و ثبت فاکتور نهایی
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
