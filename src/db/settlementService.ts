import {
  StaffCommissionSettings,
  ServiceCompletionRecord,
  DailySettlementRecord,
  DailyStaffStatement,
  SettlementPaymentEntry,
  SettlementAdjustment,
  CustomerReturnStaffMetric,
  CommissionType,
  SettlementStatus,
} from '../types';
import { FaceCardStorageEngine } from './storage';
import { OwnerPortalService } from './ownerPortalService';

const SETTLEMENT_KEYS = {
  SETTINGS: 'facecard_staff_commission_settings_v6',
  COMPLETIONS: 'facecard_service_completions_v6',
  SETTLEMENTS: 'facecard_daily_settlements_v6',
};

const DEFAULT_COMMISSION_SETTINGS: StaffCommissionSettings[] = [
  {
    staffId: 'staff_1',
    salonId: 'salon_main',
    commissionType: 'PERCENTAGE_COLLECTED',
    defaultPercentage: 45, // 45% of collected service amount
    fixedSalaryTomans: 12000000,
    effectiveDateTimestamp: Date.now() - 90 * 86400000,
    isActive: true,
  },
  {
    staffId: 'staff_2',
    salonId: 'salon_main',
    commissionType: 'CATEGORY_PERCENTAGE',
    defaultPercentage: 40,
    fixedSalaryTomans: 14000000,
    categoryRates: {
      COLORING: 50, // 50% for coloring master
      SKINCARE: 45,
    },
    effectiveDateTimestamp: Date.now() - 90 * 86400000,
    isActive: true,
  },
  {
    staffId: 'staff_3',
    salonId: 'salon_main',
    commissionType: 'PERCENTAGE_COLLECTED',
    defaultPercentage: 35,
    fixedSalaryTomans: 9000000,
    effectiveDateTimestamp: Date.now() - 60 * 86400000,
    isActive: true,
  },
];

export class SettlementService {
  // --- Commission Settings ---
  static getCommissionSettings(): StaffCommissionSettings[] {
    try {
      const raw = localStorage.getItem(SETTLEMENT_KEYS.SETTINGS);
      if (!raw) {
        localStorage.setItem(SETTLEMENT_KEYS.SETTINGS, JSON.stringify(DEFAULT_COMMISSION_SETTINGS));
        return DEFAULT_COMMISSION_SETTINGS;
      }
      return JSON.parse(raw);
    } catch {
      return DEFAULT_COMMISSION_SETTINGS;
    }
  }

  static getStaffCommissionSetting(staffId: string): StaffCommissionSettings {
    const list = this.getCommissionSettings();
    const found = list.find((s) => s.staffId === staffId);
    if (found) return found;

    // Default fallback
    return {
      staffId,
      salonId: 'salon_main',
      commissionType: 'PERCENTAGE_COLLECTED',
      defaultPercentage: 40,
      fixedSalaryTomans: 10000000,
      effectiveDateTimestamp: Date.now(),
      isActive: true,
    };
  }

  static saveCommissionSettings(settings: StaffCommissionSettings[], ownerId: string): void {
    localStorage.setItem(SETTLEMENT_KEYS.SETTINGS, JSON.stringify(settings));
    OwnerPortalService.recordAudit({
      salonId: settings[0]?.salonId || 'salon_main',
      actorOwnerId: ownerId,
      actorName: 'مدیر سالن',
      domain: 'ADMIN',
      action: 'UPDATE_COMMISSION_SETTINGS',
      field: settings[0]?.staffId,
      newValue: `Type: ${settings[0]?.commissionType} | %: ${settings[0]?.defaultPercentage}`,
    });
  }

  // --- Completed Service Records ---
  static getServiceCompletions(): ServiceCompletionRecord[] {
    try {
      const raw = localStorage.getItem(SETTLEMENT_KEYS.COMPLETIONS);
      if (!raw) {
        // Seed default completed records from existing visits in storage engine
        const initial = this.generateSeedCompletions();
        localStorage.setItem(SETTLEMENT_KEYS.COMPLETIONS, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static saveServiceCompletions(records: ServiceCompletionRecord[]): void {
    localStorage.setItem(SETTLEMENT_KEYS.COMPLETIONS, JSON.stringify(records));
  }

  private static generateSeedCompletions(): ServiceCompletionRecord[] {
    const visits = FaceCardStorageEngine.getVisits();
    const staffList = FaceCardStorageEngine.getStaff();
    const servicesList = FaceCardStorageEngine.getServices();
    const completions: ServiceCompletionRecord[] = [];

    visits.forEach((v, idx) => {
      const staff = staffList[idx % staffList.length] || staffList[0];
      const srv = servicesList[idx % servicesList.length] || servicesList[0];
      const price = v.totalAmountTomans || srv.priceTomans || 350000;
      const discount = 0;
      const collected = price - discount;

      const setting = this.getStaffCommissionSetting(staff.id);
      let rate = setting.defaultPercentage;
      if (setting.commissionType === 'CATEGORY_PERCENTAGE' && setting.categoryRates?.[srv.category]) {
        rate = setting.categoryRates[srv.category];
      }

      // NO floating-point arithmetic for financial calculations: integer Math.round
      const earned = Math.round((collected * rate) / 100);

      completions.push({
        id: `comp_${v.id}_${idx}`,
        salonId: 'salon_main',
        staffId: staff.id,
        staffName: staff.fullName,
        customerId: v.customerId,
        customerName: v.customerName,
        serviceId: srv.id,
        serviceName: srv.name,
        serviceCategory: srv.category,
        servicePriceTomans: price,
        discountTomans: discount,
        finalCollectedTomans: collected,
        completionTimestamp: v.visitTimestamp,
        appliedCommissionRule: {
          type: setting.commissionType,
          rateValue: rate,
          earnedCommissionTomans: earned,
        },
        isSettled: false,
      });
    });

    return completions;
  }

  // --- Daily Settlement Calculation Engine (Pure Integer Arithmetic) ---
  static calculateDailySettlement(
    businessDateString: string,
    salonId: string = 'salon_main'
  ): DailySettlementRecord {
    const allCompletions = this.getServiceCompletions();
    const staffList = FaceCardStorageEngine.getStaff();

    // Filter completions matching business date (YYYY-MM-DD)
    const targetCompletions = allCompletions.filter((c) => {
      const dStr = new Date(c.completionTimestamp).toISOString().split('T')[0];
      return c.salonId === salonId && dStr === businessDateString;
    });

    const staffStatements: DailyStaffStatement[] = [];
    let totalServicesCount = targetCompletions.length;
    let totalGrossRevenue = 0;
    let totalCollectedRevenue = 0;
    let totalDiscounts = 0;
    let totalCommissionEarned = 0;
    let totalPaid = 0;
    let totalRemaining = 0;

    // Load existing saved settlement record if present to preserve payment entries & adjustments
    const existingSettlements = this.getDailySettlements(salonId);
    const existingRecord = existingSettlements.find((s) => s.businessDateString === businessDateString);

    staffList.forEach((staff) => {
      const staffCompletions = targetCompletions.filter((c) => c.staffId === staff.id);
      const setting = this.getStaffCommissionSetting(staff.id);

      let gross = 0;
      let discounts = 0;
      let collected = 0;
      let earned = 0;

      staffCompletions.forEach((c) => {
        gross += c.servicePriceTomans;
        discounts += c.discountTomans;
        collected += c.finalCollectedTomans;
        earned += c.appliedCommissionRule.earnedCommissionTomans;
      });

      // Daily prorated fixed salary (monthly / 30 days)
      const dailySalary = Math.round((setting.fixedSalaryTomans || 0) / 30);

      const existingStatement = existingRecord?.staffStatements.find((st) => st.staffId === staff.id);
      const payments = existingStatement?.payments || [];
      const adjustments = existingStatement?.adjustments || [];

      let paidSum = 0;
      payments.forEach((p) => {
        paidSum += p.amountTomans;
      });

      let adjSum = 0;
      adjustments.forEach((a) => {
        adjSum += a.amountTomans;
      });

      const totalDue = earned + dailySalary + adjSum;
      const remaining = Math.max(0, totalDue - paidSum);
      const status = paidSum >= totalDue ? 'SETTLED' : paidSum > 0 ? 'PARTIALLY_PAID' : 'UNSETTLED';

      totalGrossRevenue += gross;
      totalDiscounts += discounts;
      totalCollectedRevenue += collected;
      totalCommissionEarned += earned;
      totalPaid += paidSum;
      totalRemaining += remaining;

      staffStatements.push({
        staffId: staff.id,
        staffName: staff.fullName,
        businessDateString,
        servicesPerformedCount: staffCompletions.length,
        grossRevenueTomans: gross,
        discountsTomans: discounts,
        netCollectedTomans: collected,
        commissionEarnedTomans: earned,
        fixedSalaryDailyTomans: dailySalary,
        adjustmentsTotalTomans: adjSum,
        totalDueTomans: totalDue,
        totalPaidTomans: paidSum,
        remainingBalanceTomans: remaining,
        status,
        completedServices: staffCompletions,
        payments,
        adjustments,
      });
    });

    const overallStatus: SettlementStatus =
      totalRemaining === 0 && totalServicesCount > 0
        ? 'SETTLED'
        : totalPaid > 0
        ? 'PARTIALLY_PAID'
        : 'UNSETTLED';

    const record: DailySettlementRecord = {
      id: existingRecord ? existingRecord.id : `stl_${salonId}_${businessDateString}`,
      salonId,
      businessDateString,
      totalServicesCount,
      totalGrossRevenueTomans: totalGrossRevenue,
      totalCollectedRevenueTomans: totalCollectedRevenue,
      totalDiscountsTomans: totalDiscounts,
      totalCommissionEarnedTomans: totalCommissionEarned,
      totalPaidTomans: totalPaid,
      totalRemainingPayableTomans: totalRemaining,
      status: overallStatus,
      staffStatements,
      lastUpdatedTimestamp: Date.now(),
    };

    return record;
  }

  static getDailySettlements(salonId: string = 'salon_main'): DailySettlementRecord[] {
    try {
      const raw = localStorage.getItem(SETTLEMENT_KEYS.SETTLEMENTS);
      const list: DailySettlementRecord[] = raw ? JSON.parse(raw) : [];
      return list.filter((s) => s.salonId === salonId);
    } catch {
      return [];
    }
  }

  static saveDailySettlement(record: DailySettlementRecord, ownerId: string): void {
    const all = JSON.parse(localStorage.getItem(SETTLEMENT_KEYS.SETTLEMENTS) || '[]') as DailySettlementRecord[];
    const idx = all.findIndex((s) => s.id === record.id || (s.salonId === record.salonId && s.businessDateString === record.businessDateString));
    if (idx !== -1) {
      all[idx] = record;
    } else {
      all.unshift(record);
    }
    localStorage.setItem(SETTLEMENT_KEYS.SETTLEMENTS, JSON.stringify(all));

    OwnerPortalService.recordAudit({
      salonId: record.salonId,
      actorOwnerId: ownerId,
      actorName: 'مدیر سالن',
      domain: 'ADMIN',
      action: 'SAVE_DAILY_SETTLEMENT',
      field: record.businessDateString,
      newValue: `Total Collected: ${record.totalCollectedRevenueTomans} T | Remaining: ${record.totalRemainingPayableTomans} T`,
    });
  }

  // --- End-of-Day Settlement Payment & Adjustment Workflows (Database transaction safety simulation) ---
  static recordSettlementPayment(params: {
    salonId: string;
    businessDateString: string;
    staffId: string;
    amountTomans: number;
    paymentMethod: SettlementPaymentEntry['paymentMethod'];
    referenceNumber?: string;
    managerNotes: string;
    ownerId: string;
  }): { success: boolean; updatedRecord?: DailySettlementRecord; error?: string } {
    if (params.amountTomans <= 0) {
      return { success: false, error: 'مبلغ پرداختی باید بزرگتر از صفر باشد.' };
    }

    const record = this.calculateDailySettlement(params.businessDateString, params.salonId);
    const statement = record.staffStatements.find((st) => st.staffId === params.staffId);
    if (!statement) {
      return { success: false, error: 'پرسنل مورد نظر در این روز یافت نشد.' };
    }

    if (params.amountTomans > statement.remainingBalanceTomans + 1000) {
      return {
        success: false,
        error: `مبلغ پرداختی (${params.amountTomans.toLocaleString('fa-IR')} تومان) نمی‌تواند بیش از مانده بدهی (${statement.remainingBalanceTomans.toLocaleString('fa-IR')} تومان) باشد.`,
      };
    }

    const newPayment: SettlementPaymentEntry = {
      paymentId: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      amountTomans: params.amountTomans,
      paymentMethod: params.paymentMethod,
      referenceNumber: params.referenceNumber?.trim(),
      managerNotes: params.managerNotes.trim(),
      recordedByOwnerId: params.ownerId,
    };

    statement.payments.push(newPayment);

    // Re-calculate statement totals
    let paidSum = 0;
    statement.payments.forEach((p) => (paidSum += p.amountTomans));
    statement.totalPaidTomans = paidSum;
    statement.remainingBalanceTomans = Math.max(0, statement.totalDueTomans - paidSum);
    statement.status = statement.remainingBalanceTomans === 0 ? 'SETTLED' : 'PARTIALLY_PAID';

    // Re-calculate record totals
    let totalPaid = 0;
    let totalRemaining = 0;
    record.staffStatements.forEach((st) => {
      totalPaid += st.totalPaidTomans;
      totalRemaining += st.remainingBalanceTomans;
    });
    record.totalPaidTomans = totalPaid;
    record.totalRemainingPayableTomans = totalRemaining;
    record.status = totalRemaining === 0 ? 'SETTLED' : totalPaid > 0 ? 'PARTIALLY_PAID' : 'UNSETTLED';
    record.lastUpdatedTimestamp = Date.now();

    this.saveDailySettlement(record, params.ownerId);

    OwnerPortalService.recordAudit({
      salonId: params.salonId,
      actorOwnerId: params.ownerId,
      actorName: 'مدیر سالن',
      domain: 'ADMIN',
      action: 'RECORD_SETTLEMENT_PAYMENT',
      field: params.staffId,
      newValue: `${params.amountTomans} Toman (${params.paymentMethod})`,
    });

    return { success: true, updatedRecord: record };
  }

  static recordSettlementAdjustment(params: {
    salonId: string;
    businessDateString: string;
    staffId: string;
    amountTomans: number;
    reason: string;
    ownerId: string;
  }): { success: boolean; updatedRecord?: DailySettlementRecord; error?: string } {
    if (!params.reason.trim()) {
      return { success: false, error: 'ثبت دلیل تعدیل (Adjustment Reason) الزامی است.' };
    }

    const record = this.calculateDailySettlement(params.businessDateString, params.salonId);
    const statement = record.staffStatements.find((st) => st.staffId === params.staffId);
    if (!statement) return { success: false, error: 'پرسنل یافت نشد.' };

    const newAdj: SettlementAdjustment = {
      adjustmentId: `adj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      amountTomans: params.amountTomans,
      reason: params.reason.trim(),
      recordedByOwnerId: params.ownerId,
    };

    statement.adjustments.push(newAdj);

    // Recalculate sums
    let adjSum = 0;
    statement.adjustments.forEach((a) => (adjSum += a.amountTomans));
    statement.adjustmentsTotalTomans = adjSum;

    const baseEarned = statement.commissionEarnedTomans + statement.fixedSalaryDailyTomans;
    statement.totalDueTomans = baseEarned + adjSum;
    statement.remainingBalanceTomans = Math.max(0, statement.totalDueTomans - statement.totalPaidTomans);
    statement.status = statement.remainingBalanceTomans === 0 ? 'SETTLED' : statement.totalPaidTomans > 0 ? 'PARTIALLY_PAID' : 'UNSETTLED';

    let totalRemaining = 0;
    record.staffStatements.forEach((st) => (totalRemaining += st.remainingBalanceTomans));
    record.totalRemainingPayableTomans = totalRemaining;
    record.lastUpdatedTimestamp = Date.now();

    this.saveDailySettlement(record, params.ownerId);

    OwnerPortalService.recordAudit({
      salonId: params.salonId,
      actorOwnerId: params.ownerId,
      actorName: 'مدیر سالن',
      domain: 'ADMIN',
      action: 'RECORD_SETTLEMENT_ADJUSTMENT',
      field: params.staffId,
      newValue: `${params.amountTomans} Toman | Reason: ${params.reason}`,
    });

    return { success: true, updatedRecord: record };
  }

  // --- Customer Return Integration Metrics ---
  static getCustomerReturnStaffMetrics(salonId: string = 'salon_main'): CustomerReturnStaffMetric[] {
    const staffList = FaceCardStorageEngine.getStaff();
    const completions = this.getServiceCompletions().filter((c) => c.salonId === salonId);
    const customers = FaceCardStorageEngine.getCustomers();

    const metrics: CustomerReturnStaffMetric[] = staffList.map((staff) => {
      const staffComps = completions.filter((c) => c.staffId === staff.id);
      const uniqueCustIds = new Set(staffComps.map((c) => c.customerId).filter(Boolean));

      let returningCount = 0;
      let firstTimeCount = 0;
      let revenueFromReturning = 0;
      let commissionFromReturning = 0;

      uniqueCustIds.forEach((custId) => {
        const cust = customers.find((c) => c.id === custId);
        const custComps = staffComps.filter((c) => c.customerId === custId);
        const isReturning = (cust?.totalVisitsCount || custComps.length) > 1;

        if (isReturning) {
          returningCount++;
          custComps.forEach((c) => {
            revenueFromReturning += c.finalCollectedTomans;
            commissionFromReturning += c.appliedCommissionRule.earnedCommissionTomans;
          });
        } else {
          firstTimeCount++;
        }
      });

      const totalServed = uniqueCustIds.size;
      const returnRate = totalServed > 0 ? Math.round((returningCount / totalServed) * 100) : 0;

      return {
        staffId: staff.id,
        staffName: staff.fullName,
        totalServedCustomers: totalServed,
        returningCustomersCount: returningCount,
        firstTimeCustomersCount: firstTimeCount,
        returnRatePercentage: returnRate,
        revenueFromReturningTomans: revenueFromReturning,
        commissionFromReturningTomans: commissionFromReturning,
      };
    });

    return metrics;
  }
}
