import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ReturnReminder, FollowUpStatus, FollowUpChannel } from '../types';
import {
  RotateCcw,
  Phone,
  MessageCircle,
  Mail,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  Search,
  Filter,
  History,
  MessageSquare,
  Sparkles,
  CalendarPlus,
} from 'lucide-react';

export const CustomerReturnScreen: React.FC<{ onOpenBooking: () => void }> = ({ onOpenBooking }) => {
  const {
    customers,
    reminders,
    communications,
    updateReminderStatus,
    logCommunication,
    isRtl,
    t,
  } = useApp();

  const [activeSegment, setActiveSegment] = useState<'OVERDUE' | 'DUE_SOON' | 'ACTIVE' | 'DORMANT'>(
    'OVERDUE'
  );
  const [selectedReminder, setSelectedReminder] = useState<ReturnReminder | null>(null);
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [followUpStatus, setFollowUpStatus] = useState<FollowUpStatus>('CONTACTED');
  const [followUpChannel, setFollowUpChannel] = useState<FollowUpChannel>('PHONE');

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // Segment customers
  const segmentedCustomers = customers.filter((c) => {
    if (c.isArchived) return false;
    if (!c.lastVisitTimestamp) return activeSegment === 'ACTIVE'; // or new

    const daysSince = Math.floor((now - c.lastVisitTimestamp) / day);
    const cycle = c.expectedReturnIntervalDays || 21;

    if (activeSegment === 'OVERDUE') {
      return daysSince > cycle && daysSince <= 60;
    } else if (activeSegment === 'DUE_SOON') {
      return daysSince >= cycle - 3 && daysSince <= cycle;
    } else if (activeSegment === 'ACTIVE') {
      return daysSince < cycle - 3;
    } else if (activeSegment === 'DORMANT') {
      return daysSince > 60;
    }
    return true;
  });

  const handleOpenFollowUp = (rem: ReturnReminder) => {
    setSelectedReminder(rem);
    setFollowUpNotes(rem.followUpNotes || '');
    setFollowUpStatus('CONTACTED');
    setFollowUpChannel('PHONE');
  };

  const handleSaveFollowUp = () => {
    if (!selectedReminder) return;
    updateReminderStatus(selectedReminder.id, followUpStatus, followUpChannel, followUpNotes);
    setSelectedReminder(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-rose-500" />
            <span>موتور هوشمند بازگشت مشتری و مرکز ارتباطات</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            محاسبه چرخه بازگشت، دسته‌بندی مراجعین، ثبت تماس‌ها و پیگیری بدون اعلان‌های فیک
          </p>
        </div>

        <button
          onClick={onOpenBooking}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition active:scale-95 self-start sm:self-auto"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>رزرو نوبت بازگشت</span>
        </button>
      </div>

      {/* Intelligence Segments */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            id: 'OVERDUE',
            label: 'گذشته از موعد (نیازمند تماس)',
            desc: 'فاصله بیش از دوره بازگشت (۲۱ الی ۶۰ روز)',
            color: 'border-rose-900/40 bg-rose-950/20 text-rose-300',
          },
          {
            id: 'DUE_SOON',
            label: 'نزدیک به موعد بازگشت',
            desc: 'در ۳ روز آینده به دوره تخمینی می‌رسند',
            color: 'border-amber-900/40 bg-amber-950/20 text-amber-300',
          },
          {
            id: 'ACTIVE',
            label: 'مشتریان فعال و جاری',
            desc: 'به‌تازگی خدمات دریافت کرده‌اند',
            color: 'border-emerald-900/40 bg-emerald-950/20 text-emerald-300',
          },
          {
            id: 'DORMANT',
            label: 'مشتریان راکد (+۶۰ روز)',
            desc: 'نیاز به پیشنهاد ویژه و یادآوری اختصاصی',
            color: 'border-slate-800 bg-slate-900/60 text-slate-400',
          },
        ].map((seg) => (
          <div
            key={seg.id}
            onClick={() => setActiveSegment(seg.id as typeof activeSegment)}
            className={`cursor-pointer rounded-2xl p-4 border transition ${seg.color} ${
              activeSegment === seg.id ? 'ring-2 ring-rose-500' : 'hover:border-slate-700'
            }`}
          >
            <h3 className="font-bold text-xs sm:text-sm">{seg.label}</h3>
            <p className="text-[11px] opacity-80 mt-1 leading-snug">{seg.desc}</p>
          </div>
        ))}
      </div>

      {/* Segmented Customers List */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
          <span>لیست مراجعین دسته‌بندی انتخاب‌شده</span>
          <span className="text-xs text-slate-400">
            {segmentedCustomers.length} مشتری در این وضعیت
          </span>
        </h3>

        {segmentedCustomers.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            در این دسته‌بندی مشتری‌ای ثبت نشده است.
          </div>
        ) : (
          <div className="space-y-3">
            {segmentedCustomers.map((c) => {
              const daysSince = c.lastVisitTimestamp
                ? Math.floor((now - c.lastVisitTimestamp) / day)
                : 0;

              return (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white">{c.fullName}</h4>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                        {daysSince} روز از آخرین مراجعه
                      </span>
                      <span className="text-[11px] text-slate-400">
                        (دوره: {c.expectedReturnIntervalDays} روز)
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-1">
                      شماره: <span className="dir-ltr text-slate-300">{c.phoneNumber}</span> • کل
                      مراجعات: {c.totalVisitsCount} بار
                    </p>

                    {c.formulaOrPreferences && (
                      <p className="text-[11px] text-slate-300 mt-1 italic line-clamp-1">
                        فرمول: {c.formulaOrPreferences}
                      </p>
                    )}
                  </div>

                  {/* Real Communication Dispatch Buttons */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    <a
                      href={`tel:${c.phoneNumber}`}
                      title="تماس صوتی مستقیم"
                      className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1 shadow-md shadow-emerald-950/40 transition"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">تماس تلفنی</span>
                    </a>

                    <a
                      href={`https://wa.me/${c.phoneNumber.replace(/^0/, '98')}`}
                      target="_blank"
                      rel="noreferrer"
                      title="ارسال پیام واتساپ"
                      className="p-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium flex items-center gap-1 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">واتساپ</span>
                    </a>

                    <a
                      href={`sms:${c.phoneNumber}`}
                      title="ارسال پیامک"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1 transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">پیامک</span>
                    </a>

                    <button
                      onClick={() =>
                        handleOpenFollowUp({
                          id: `rem_${c.id}`,
                          customerId: c.id,
                          customerName: c.fullName,
                          customerPhone: c.phoneNumber,
                          lastVisitTimestamp: c.lastVisitTimestamp || 0,
                          daysSinceLastVisit: daysSince,
                          expectedIntervalDays: c.expectedReturnIntervalDays,
                          status: 'PENDING',
                          channel: 'PHONE',
                          followUpNotes: '',
                          contactedTimestamp: null,
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition"
                    >
                      ثبت نتیجه پیگیری
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Unified Communication History Logs */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <History className="w-4 h-4 text-blue-400" />
          <span>تاریخچه ارتباطات و لاگ پیگیری‌های سالن</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          گزارش دقیق پیام‌های ثبت‌شده، تماس‌های برقرارشده و پاسخ‌های دریافتی از مراجعین
        </p>

        {communications.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs">
            هنوز سابقه‌ای در لاگ ارتباطات ثبت نشده است.
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {communications.map((comm) => (
              <div
                key={comm.id}
                className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{comm.customerName}</span>
                    <span className="text-[10px] px-2 py-0.2 rounded bg-slate-800 text-slate-300">
                      کانال: {comm.channel}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(comm.timestamp).toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <p className="text-slate-300 mt-1">{comm.messageText}</p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">ثبت توسط: {comm.staffName}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Follow-Up Status Dialog */}
      {selectedReminder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-white">ثبت نتیجه پیگیری بازگشت مشتری</h3>
            <p className="text-xs text-slate-300">
              مشتری: <strong className="text-white">{selectedReminder.customerName}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">نتیجه تماس / پیگیری</label>
                <select
                  value={followUpStatus}
                  onChange={(e) => setFollowUpStatus(e.target.value as FollowUpStatus)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="CONTACTED">تماس حاصل شد (در حال تصمیم‌گیری)</option>
                  <option value="BOOKED">نوبت جدید رزرو و هماهنگ شد</option>
                  <option value="DISMISSED">مشتری موقتاً تمایلی به مراجعه ندارد</option>
                  <option value="PENDING">پاسخ نداد (نیاز به تماس مجدد)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">کانال ارتباطی استفاده‌شده</label>
                <select
                  value={followUpChannel}
                  onChange={(e) => setFollowUpChannel(e.target.value as FollowUpChannel)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="PHONE">تماس تلفنی</option>
                  <option value="WHATSAPP">پیام در واتساپ</option>
                  <option value="SMS">پیامک متنی</option>
                  <option value="IN_PERSON">حضوری</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">یادداشت پرسنل در مورد تماس</label>
                <textarea
                  rows={2}
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  placeholder="مثال: مشتری مسافرت بود و قرار شد هفته آینده تماس بگیرد..."
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedReminder(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                انصراف
              </button>
              <button
                onClick={handleSaveFollowUp}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40"
              >
                ثبت در سوابق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
