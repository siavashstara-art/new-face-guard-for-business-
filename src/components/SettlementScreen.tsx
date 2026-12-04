import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { SettlementService } from '../db/settlementService';
import { FaceCardStorageEngine } from '../db/storage';
import {
  DailySettlementRecord,
  DailyStaffStatement,
  StaffCommissionSettings,
  CustomerReturnStaffMetric,
  CommissionType,
} from '../types';
import {
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Shield,
  UserCheck,
  Users,
  AlertCircle,
  Award,
  ChevronDown,
  TrendingUp,
} from 'lucide-react';

export const SettlementScreen: React.FC = () => {
  const { staff, permissions } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'daily' | 'settings' | 'metrics'>('daily');

  // Today's date YYYY-MM-DD
  const todayDateStr = new Date().toISOString().split('T')[0];
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayDateStr);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('ALL');

  // Settlement Calculation State
  const [settlementRecord, setSettlementRecord] = useState<DailySettlementRecord>(() =>
    SettlementService.calculateDailySettlement(selectedDateStr)
  );

  // Payment Recording Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [targetStatementForPayment, setTargetStatementForPayment] = useState<DailyStaffStatement | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    amountTomans: 0,
    paymentMethod: 'CASH' as 'CASH' | 'BANK_TRANSFER' | 'CARD_TO_CARD' | 'CHEQUE',
    referenceNumber: '',
    managerNotes: 'تسویه کمیسیون شیفت روز',
  });
  const [paymentFeedback, setPaymentFeedback] = useState<string | null>(null);

  // Adjustment Modal State
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [targetStatementForAdj, setTargetStatementForAdj] = useState<DailyStaffStatement | null>(null);
  const [adjustmentForm, setAdjustmentForm] = useState({
    amountTomans: 50000,
    reason: 'پاداش عملکرد و رضایت مشتری',
  });

  // Commission Settings State
  const [commissionSettingsList, setCommissionSettingsList] = useState<StaffCommissionSettings[]>(() =>
    SettlementService.getCommissionSettings()
  );
  const [selectedStaffForSetting, setSelectedStaffForSetting] = useState<string>(staff[0]?.id || 'staff_1');
  const activeSetting = useMemo(
    () => SettlementService.getStaffCommissionSetting(selectedStaffForSetting),
    [selectedStaffForSetting, commissionSettingsList]
  );
  const [settingDraft, setSettingDraft] = useState<StaffCommissionSettings>(activeSetting);

  // Customer Return Metrics
  const returnMetrics: CustomerReturnStaffMetric[] = useMemo(
    () => SettlementService.getCustomerReturnStaffMetrics('salon_main'),
    [settlementRecord]
  );

  // Handle date change
  const handleDateChange = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    const rec = SettlementService.calculateDailySettlement(dateStr);
    setSettlementRecord(rec);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStatementForPayment) return;

    const res = SettlementService.recordSettlementPayment({
      salonId: 'salon_main',
      businessDateString: selectedDateStr,
      staffId: targetStatementForPayment.staffId,
      amountTomans: Number(paymentForm.amountTomans),
      paymentMethod: paymentForm.paymentMethod,
      referenceNumber: paymentForm.referenceNumber,
      managerNotes: paymentForm.managerNotes,
      ownerId: 'owner_admin',
    });

    if (!res.success) {
      setPaymentFeedback(res.error || 'خطا در ثبت پرداخت');
      return;
    }

    if (res.updatedRecord) {
      setSettlementRecord(res.updatedRecord);
    }
    setIsPaymentModalOpen(false);
    setPaymentFeedback(null);
  };

  const handleRecordAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStatementForAdj) return;

    const res = SettlementService.recordSettlementAdjustment({
      salonId: 'salon_main',
      businessDateString: selectedDateStr,
      staffId: targetStatementForAdj.staffId,
      amountTomans: Number(adjustmentForm.amountTomans),
      reason: adjustmentForm.reason,
      ownerId: 'owner_admin',
    });

    if (res.success && res.updatedRecord) {
      setSettlementRecord(res.updatedRecord);
    }
    setIsAdjustmentModalOpen(false);
  };

  const handleSaveCommissionSetting = (e: React.FormEvent) => {
    e.preventDefault();
    const list = SettlementService.getCommissionSettings();
    const idx = list.findIndex((s) => s.staffId === selectedStaffForSetting);
    if (idx !== -1) {
      list[idx] = settingDraft;
    } else {
      list.push(settingDraft);
    }
    SettlementService.saveCommissionSettings(list, 'owner_admin');
    setCommissionSettingsList([...list]);
    const rec = SettlementService.calculateDailySettlement(selectedDateStr);
    setSettlementRecord(rec);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-white shadow-md">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white">کمیسیون روزانه، تسویه حساب پرسنل و مدیریت پرداختی‌ها</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded">
                اسکریپت ۱۶
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              محاسبه اتوماتیک کمیسیون از خدمات انجام‌شده، ثبت پرداختی‌ها، تعدیلات و یکپارچگی با بازگشت مشتری
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveSubTab('daily')}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeSubTab === 'daily' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            تسویه روزانه (Daily)
          </button>
          <button
            onClick={() => setActiveSubTab('settings')}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeSubTab === 'settings' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            قوانین کمیسیون پرسنل
          </button>
          <button
            onClick={() => setActiveSubTab('metrics')}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              activeSubTab === 'metrics' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            عملکرد و بازگشت مشتری
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: DAILY SETTLEMENTS */}
      {activeSubTab === 'daily' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-rose-400" />
                <span className="text-slate-300">تاریخ کاری:</span>
                <input
                  type="date"
                  value={selectedDateStr}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-white font-mono"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-300">پرسنل:</span>
                <select
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-white"
                >
                  <option value="ALL">همه پرسنل سالن</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>{s.fullName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">وضعیت تسویه روز:</span>
              <span
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                  settlementRecord.status === 'SETTLED'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : settlementRecord.status === 'PARTIALLY_PAID'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {settlementRecord.status === 'SETTLED' ? 'تسویه کامل' : settlementRecord.status === 'PARTIALLY_PAID' ? 'تسویه جزئی' : 'تسویه نشده'}
              </span>
            </div>
          </div>

          {/* Daily Financial Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-slate-400 block mb-1">خدمات انجام‌شده</span>
              <span className="text-xl font-bold text-white">{settlementRecord.totalServicesCount} خدمت</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-slate-400 block mb-1">درآمد خالص وصولی</span>
              <span className="text-sm font-bold text-cyan-300 block mt-1 font-mono">
                {settlementRecord.totalCollectedRevenueTomans.toLocaleString('fa-IR')} تومان
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-slate-400 block mb-1">کل کمیسیون پرسنل</span>
              <span className="text-sm font-bold text-amber-300 block mt-1 font-mono">
                {settlementRecord.totalCommissionEarnedTomans.toLocaleString('fa-IR')} تومان
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-slate-400 block mb-1">مبلغ پرداختی انجام‌شده</span>
              <span className="text-sm font-bold text-emerald-400 block mt-1 font-mono">
                {settlementRecord.totalPaidTomans.toLocaleString('fa-IR')} تومان
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-slate-400 block mb-1">باقی‌مانده قابل پرداخت</span>
              <span className="text-sm font-bold text-rose-400 block mt-1 font-mono">
                {settlementRecord.totalRemainingPayableTomans.toLocaleString('fa-IR')} تومان
              </span>
            </div>
          </div>

          {/* Staff Settlement Statements */}
          <div className="space-y-4">
            {settlementRecord.staffStatements
              .filter((st) => selectedStaffId === 'ALL' || st.staffId === selectedStaffId)
              .map((statement) => (
                <div key={statement.staffId} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-white">
                        {statement.staffName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">{statement.staffName}</h3>
                        <p className="text-[11px] text-slate-400">
                          تعداد خدمات: {statement.servicesPerformedCount} • درآمد خالص: {statement.netCollectedTomans.toLocaleString('fa-IR')} تومان
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${
                          statement.status === 'SETTLED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : statement.status === 'PARTIALLY_PAID'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {statement.status === 'SETTLED' ? 'تسویه کامل' : statement.status === 'PARTIALLY_PAID' ? 'پرداخت جزئی' : 'تسویه نشده'}
                      </span>

                      <button
                        onClick={() => {
                          setTargetStatementForPayment(statement);
                          setPaymentForm({
                            ...paymentForm,
                            amountTomans: statement.remainingBalanceTomans,
                          });
                          setIsPaymentModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>ثبت پرداختی</span>
                      </button>

                      <button
                        onClick={() => {
                          setTargetStatementForAdj(statement);
                          setIsAdjustmentModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                      >
                        تعدیل / پاداش
                      </button>
                    </div>
                  </div>

                  {/* Financial Breakdown Table for this Staff */}
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-slate-950 p-3 rounded-xl">
                    <div>
                      <span className="text-slate-500 block text-[10px]">کمیسیون خدمات</span>
                      <strong className="text-amber-300">{statement.commissionEarnedTomans.toLocaleString('fa-IR')} ت</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">پایه حقوق روزانه</span>
                      <strong className="text-slate-200">{statement.fixedSalaryDailyTomans.toLocaleString('fa-IR')} ت</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">تعدیلات (پاداش/کسور)</span>
                      <strong className={statement.adjustmentsTotalTomans >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {statement.adjustmentsTotalTomans.toLocaleString('fa-IR')} ت
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">مجموع قابل پرداخت</span>
                      <strong className="text-white">{statement.totalDueTomans.toLocaleString('fa-IR')} ت</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">پرداخت شده</span>
                      <strong className="text-emerald-400">{statement.totalPaidTomans.toLocaleString('fa-IR')} ت</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">باقی‌مانده بدهی</span>
                      <strong className="text-rose-400">{statement.remainingBalanceTomans.toLocaleString('fa-IR')} ت</strong>
                    </div>
                  </div>

                  {/* Completed Services list for this staff */}
                  {statement.completedServices.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-slate-400 font-bold block">جزئیات خدمات انجام‌شده در این روز:</span>
                      <div className="space-y-1">
                        {statement.completedServices.map((cs) => (
                          <div key={cs.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between text-[11px]">
                            <div>
                              <strong className="text-white">{cs.serviceName}</strong>
                              <span className="text-slate-400 mx-2">• مشتری: {cs.customerName || 'مهمان'}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-slate-300">{cs.finalCollectedTomans.toLocaleString('fa-IR')} ت</span>
                              <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono">
                                کمیسیون ({cs.appliedCommissionRule.rateValue}%): {cs.appliedCommissionRule.earnedCommissionTomans.toLocaleString('fa-IR')} ت
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Payment History */}
                  {statement.payments.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 text-[11px]">
                      <span className="text-slate-400 font-bold block mb-1">تاریخچه پرداخت‌های ثبت‌شده:</span>
                      <div className="space-y-1">
                        {statement.payments.map((p) => (
                          <div key={p.paymentId} className="p-2 rounded bg-emerald-950/20 border border-emerald-500/20 flex justify-between">
                            <span>{p.amountTomans.toLocaleString('fa-IR')} تومان ({p.paymentMethod}) • {p.managerNotes}</span>
                            <span className="text-slate-400">{new Date(p.timestamp).toLocaleTimeString('fa-IR')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>

          {/* Payment Modal */}
          {isPaymentModalOpen && targetStatementForPayment && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <form onSubmit={handleRecordPayment} className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-white">ثبت پرداختی کمیسیون برای {targetStatementForPayment.staffName}</h3>
                  <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                </div>

                {paymentFeedback && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300">
                    {paymentFeedback}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-400 mb-1">مبلغ پرداختی (تومان)</label>
                    <input
                      required
                      type="number"
                      value={paymentForm.amountTomans}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amountTomans: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono font-bold text-amber-300"
                    />
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      حداکثر قابل پرداخت: {targetStatementForPayment.remainingBalanceTomans.toLocaleString('fa-IR')} تومان
                    </span>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">روش پرداخت</label>
                    <select
                      value={paymentForm.paymentMethod}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value as any })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="CASH">نقدی (Cash)</option>
                      <option value="CARD_TO_CARD">کارت به کارت</option>
                      <option value="BANK_TRANSFER">حواله بانکی</option>
                      <option value="CHEQUE">چک تسویه</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">شماره پیگیری / مرجع (اختیاری)</label>
                    <input
                      type="text"
                      value={paymentForm.referenceNumber}
                      onChange={(e) => setPaymentForm({ ...paymentForm, referenceNumber: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">یادداشت مدیر</label>
                    <input
                      type="text"
                      value={paymentForm.managerNotes}
                      onChange={(e) => setPaymentForm({ ...paymentForm, managerNotes: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                  <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">
                    انصراف
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                    ثبت و صدور سند پرداخت
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Adjustment Modal */}
          {isAdjustmentModalOpen && targetStatementForAdj && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <form onSubmit={handleRecordAdjustment} className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-white">ثبت پاداش یا کسورات برای {targetStatementForAdj.staffName}</h3>
                  <button type="button" onClick={() => setIsAdjustmentModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-400 mb-1">مبلغ تعدیل (تومان — مثبت برای پاداش، منفی برای کسور)</label>
                    <input
                      required
                      type="number"
                      value={adjustmentForm.amountTomans}
                      onChange={(e) => setAdjustmentForm({ ...adjustmentForm, amountTomans: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono font-bold text-cyan-300"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">دلیل تعدیل (الزامی برای ممیزی)</label>
                    <input
                      required
                      type="text"
                      value={adjustmentForm.reason}
                      onChange={(e) => setAdjustmentForm({ ...adjustmentForm, reason: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      placeholder="مثال: جبران هزینه مواد یا پاداش کارکرد"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                  <button type="button" onClick={() => setIsAdjustmentModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">
                    انصراف
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold">
                    ثبت تعدیل در سابقه مالی
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: COMMISSION SETTINGS */}
      {activeSubTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="font-bold text-white mb-2">انتخاب پرسنل</h3>
            <div className="space-y-1">
              {staff.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedStaffForSetting(s.id);
                    setSettingDraft(SettlementService.getStaffCommissionSetting(s.id));
                  }}
                  className={`w-full text-right p-3 rounded-xl flex items-center justify-between transition ${
                    selectedStaffForSetting === s.id ? 'bg-rose-600 text-white font-bold' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{s.fullName}</span>
                  <span className="text-[10px] opacity-80">{s.jobTitle}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSaveCommissionSetting} className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
              تنظیم قرارداد کمیسیون و حقوق پایه برای پرسنل انتخابی
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 mb-1">نوع محاسبه کمیسیون</label>
                <select
                  value={settingDraft.commissionType}
                  onChange={(e) => setSettingDraft({ ...settingDraft, commissionType: e.target.value as CommissionType })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="PERCENTAGE_COLLECTED">درصد ثابت از مبلغ وصولی خدمت</option>
                  <option value="CATEGORY_PERCENTAGE">درصد متفاوت بر اساس دسته‌بندی خدمات</option>
                  <option value="FIXED_PER_SERVICE">مبلغ ثابت پورسانت هر خدمت</option>
                  <option value="MIXED_SALARY_COMMISSION">ترکیب حقوق پایه و پورسانت</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">درصد پیش‌فرض کمیسیون (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settingDraft.defaultPercentage}
                  onChange={(e) => setSettingDraft({ ...settingDraft, defaultPercentage: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono font-bold text-amber-300"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">حقوق پایه ماهانه (تومان)</label>
                <input
                  type="number"
                  value={settingDraft.fixedSalaryTomans}
                  onChange={(e) => setSettingDraft({ ...settingDraft, fixedSalaryTomans: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold">
                ذخیره قرارداد کمیسیون
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUB-TAB 3: CUSTOMER RETURN & STAFF PERFORMANCE INTEGRATION */}
      {activeSubTab === 'metrics' && (
        <div className="space-y-4 text-xs">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>ارزیابی عملکرد پرسنل و سهم مشتریان بازگشتی (Customer Return Integration)</span>
            </h3>
            <p className="text-slate-400">
              این بخش نشان می‌دهد هر آرایشگر چه سهمی از مراجعین تکراری و وفادار سالن داشته و درآمد بازگشتی ایشان چقدر بوده است.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {returnMetrics.map((m) => (
                <div key={m.staffId} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center font-bold text-white">
                    <span>{m.staffName}</span>
                    <span className="text-emerald-400">{m.returnRatePercentage}٪ بازگشت</span>
                  </div>
                  <div className="space-y-1 text-slate-300">
                    <div>تعداد کل مشتریان منحصربه‌فرد: <strong className="text-white">{m.totalServedCustomers}</strong></div>
                    <div>مشتریان بازگشتی وفادار: <strong className="text-cyan-300">{m.returningCustomersCount}</strong></div>
                    <div>درآمد حاصل از مراجعین بازگشتی: <strong className="text-amber-300 font-mono">{m.revenueFromReturningTomans.toLocaleString('fa-IR')} ت</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
