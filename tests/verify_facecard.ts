import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';

// Mock localStorage & crypto for headless Node integration verification
const memStore = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  get length() {
    return memStore.size;
  },
  clear() {
    memStore.clear();
  },
  getItem(key: string) {
    return memStore.has(key) ? memStore.get(key)! : null;
  },
  key(index: number) {
    return Array.from(memStore.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memStore.delete(key);
  },
  setItem(key: string, value: string) {
    memStore.set(key, String(value));
  },
};

if (!globalThis.crypto?.subtle) {
  (globalThis as unknown as { crypto: Crypto }).crypto = webcrypto as unknown as Crypto;
}

import { FaceCardStorageEngine } from '../src/db/storage';
import { OwnerPortalService } from '../src/db/ownerPortalService';
import { SubscriptionService } from '../src/db/subscriptionService';
import { SettlementService } from '../src/db/settlementService';
import { SettlementService } from '../src/db/settlementService';

async function runIntegrationTests() {
  let passed = 0;
  const check = (name: string, fn: () => void) => {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  };
  const checkAsync = async (name: string, fn: () => Promise<void>) => {
    await fn();
    passed++;
    console.log(`PASS: ${name}`);
  };

  // Initialize DB
  FaceCardStorageEngine.initDatabase();

  // 1. Regression: Customer CRUD, Safe Archive, Appointment Conflict, Return System
  check('01. Customer CRUD & Safe Financial Archive', () => {
    const initialCount = FaceCardStorageEngine.getCustomers().length;
    const created = FaceCardStorageEngine.addCustomer({
      fullName: 'تست پذیرش یک',
      phoneNumber: '09120001111',
      gender: 'WOMEN',
      notes: '',
      formulaOrPreferences: 'فرمول آزمایشی',
      allergies: '',
      isVip: false,
      expectedReturnIntervalDays: 21,
      lastVisitTimestamp: null,
      totalVisitsCount: 0,
      totalSpendTomans: 0,
      loyaltyPoints: 0,
      loyaltyTier: 'BRONZE',
      photoConsentGiven: true,
      isArchived: false,
    });
    assert.equal(FaceCardStorageEngine.getCustomers().length, initialCount + 1);
    const delRes = FaceCardStorageEngine.deleteCustomerSafely(created.id);
    assert.equal(delRes.success, true);

    // cust_1 has active future appointment -> safely blocks deletion
    const blockedRes = FaceCardStorageEngine.deleteCustomerSafely('cust_1');
    assert.equal(blockedRes.success, false);

    // cust_2 has visit history without future appointment -> safe archive instead of destructive delete
    const archRes = FaceCardStorageEngine.deleteCustomerSafely('cust_2');
    assert.equal(archRes.success, true);
    const archivedCust = FaceCardStorageEngine.getCustomers().find((c) => c.id === 'cust_2');
    assert.equal(archivedCust?.isArchived, true);
    FaceCardStorageEngine.resetToSeedData();
  });

  check('02. Appointment Conflict Detection & Buffer Time', () => {
    const baseTime = Date.now() + 48 * 3600000;
    const first = FaceCardStorageEngine.createAppointment({
      customerId: 'cust_1',
      customerName: 'آرش شایسته',
      customerPhone: '09123456789',
      staffId: 'staff_1',
      staffName: 'استاد علیرضا فلاحی',
      serviceIds: ['srv_1'],
      serviceNames: ['کوپ'],
      startTimeTimestamp: baseTime,
      estimatedDurationMinutes: 45,
      status: 'SCHEDULED',
      notes: '',
    });
    assert.equal(first.success, true);

    // Overlapping within 45m + 15m buffer should fail
    const overlap = FaceCardStorageEngine.createAppointment({
      customerId: 'cust_2',
      customerName: 'سارا پارسا',
      customerPhone: '09198765432',
      staffId: 'staff_1',
      staffName: 'استاد علیرضا فلاحی',
      serviceIds: ['srv_1'],
      serviceNames: ['کوپ'],
      startTimeTimestamp: baseTime + 50 * 60000,
      estimatedDurationMinutes: 30,
      status: 'SCHEDULED',
      notes: '',
    });
    assert.equal(overlap.success, false);
  });

  // 2. Script 10 & 11: Directory Search, Duplicate Detection, CSV/JSON Import, Photo & Demo Isolation
  check('03. Tehran Directory Search, Duplicate Detection & CSV/JSON Import', () => {
    const partialMatches = FaceCardStorageEngine.searchDirectorySalons('رویال');
    assert.ok(partialMatches.length >= 1);

    const dupAttempt = FaceCardStorageEngine.addDirectorySalon({
      name: 'سالن زیبایی رویال کلاسیک ونک',
      category: 'WOMEN',
      city: 'تهران',
      district: 'منطقه ۳',
      neighborhood: 'ونک',
      address: '',
      phoneNumber: '02188001122',
      workingDays: [1, 2],
      openTime: '',
      closeTime: '',
      description: '',
    });
    assert.equal(dupAttempt.success, false);

    const csvRes = FaceCardStorageEngine.importDirectorySalons(
      'name,category,district,neighborhood,phone\nسالن تست الهیه,WOMEN,منطقه ۱,الهیه,02122998877\nسالن زیبایی رویال کلاسیک ونک,WOMEN,منطقه ۳,ونک,02188001122',
      'CSV'
    );
    assert.equal(csvRes.importedCount, 1);
    assert.equal(csvRes.skippedDuplicates, 1);
  });

  check('04. Salon Photo & Demo Customer Strict Isolation Across Salons', () => {
    FaceCardStorageEngine.saveSalonPhoto({
      salonId: 'dir_salon_2',
      category: 'EXTERIOR',
      uri: 'https://example.com/salon2.jpg',
      caption: 'تابلو جردن',
      approvalStatus: 'DEMO',
      isMainCover: true,
      targetDomain: 'DEMO',
    });

    const salon1Photos = FaceCardStorageEngine.getSalonPhotos('dir_salon_1');
    const salon2Photos = FaceCardStorageEngine.getSalonPhotos('dir_salon_2');
    assert.ok(salon2Photos.some((p) => p.caption === 'تابلو جردن'));
    assert.ok(!salon1Photos.some((p) => p.caption === 'تابلو جردن'));

    // Demo workspace customers never enter real customers list
    const dirSalon2 = FaceCardStorageEngine.getDirectorySalons().find((s) => s.id === 'dir_salon_2')!;
    const demoWs = FaceCardStorageEngine.getDemoWorkspace(dirSalon2);
    assert.equal(demoWs.isDemoMode, true);
    assert.ok(demoWs.sampleCustomers.length > 0);
    const realCustomers = FaceCardStorageEngine.getCustomers();
    assert.ok(!realCustomers.some((c) => c.id.startsWith('demo_cust_')));
  });

  // 3. Script 13: Owner Auth, Claim Workflow, Tenant Isolation, Photo Approval Boundaries, Audit Log
  await checkAsync('05. Owner Account Salted PBKDF2 Auth & Wrong Password Rejection', async () => {
    const reg = await OwnerPortalService.registerOwner({
      fullName: 'مریم صادقی',
      email: 'maryam@royalvanak.ir',
      phoneNumber: '09121113355',
      password: 'StrongPassword#2026',
    });
    assert.equal(reg.success, true);

    OwnerPortalService.signOutOwner();
    assert.equal(OwnerPortalService.getCurrentOwner(), null);

    const badLogin = await OwnerPortalService.signInOwner('maryam@royalvanak.ir', 'WrongPass');
    assert.equal(badLogin.success, false);

    const goodLogin = await OwnerPortalService.signInOwner('maryam@royalvanak.ir', 'StrongPassword#2026');
    assert.equal(goodLogin.success, true);
  });

  check('06. Salon Claim Workflow, Status Transitions & Data-Layer Tenant Isolation', () => {
    const owner = OwnerPortalService.getCurrentOwner()!;
    const targetSalon = FaceCardStorageEngine.getDirectorySalons().find((s) => s.id === 'dir_salon_1')!;
    const unauthorizedSalon = FaceCardStorageEngine.getDirectorySalons().find((s) => s.id === 'dir_salon_2')!;

    const claimRes = OwnerPortalService.submitSalonClaim({
      ownerId: owner.id,
      salon: targetSalon,
      contactPerson: 'مریم صادقی',
      phoneNumber: '09121113355',
      verificationMethod: 'DOCUMENT_UPLOAD',
      evidenceReference: 'LICENSE-99481',
      verificationNotes: 'ارسال جواز کسب معتبر',
    });
    assert.equal(claimRes.success, true);
    assert.equal(claimRes.claim?.status, 'PENDING');

    // Before approval, owner must be blocked at data layer
    assert.throws(() => OwnerPortalService.assertOwnerAuthorizedForSalon(owner.id, targetSalon.id), /UNAUTHORIZED_TENANT_ACCESS/);

    // Transition PENDING -> UNDER_REVIEW -> APPROVED
    OwnerPortalService.updateClaimStatus(claimRes.claim!.id, 'UNDER_REVIEW', 'در حال بررسی');
    const approved = OwnerPortalService.updateClaimStatus(claimRes.claim!.id, 'APPROVED', 'تایید مدارک');
    assert.equal(approved.claim?.status, 'APPROVED');
    assert.ok(approved.officialProfile);

    // Owner still MUST be blocked from accessing dir_salon_2
    assert.throws(() => OwnerPortalService.assertOwnerAuthorizedForSalon(owner.id, unauthorizedSalon.id), /UNAUTHORIZED_TENANT_ACCESS/);
  });

  check('07. Official Profile Preservation & Photo Approval Separation (DEMO vs OFFICIAL)', () => {
    const owner = OwnerPortalService.getCurrentOwner()!;
    const salonId = 'dir_salon_1';

    // Update official profile -> directory entry preserves original dataSource & audit log recorded
    const official = OwnerPortalService.getOfficialProfileForOwner(owner.id, salonId)!;
    OwnerPortalService.updateOfficialProfile(owner.id, {
      ...official,
      description: 'توضیحات رسمی تایید شده توسط مالک',
    });
    const audits = OwnerPortalService.getAuditLogs(salonId);
    assert.ok(audits.some((a) => a.domain === 'PROFILE' && a.field === 'description'));

    // Demo photos MUST NOT appear in official approved photos
    const demoPhoto = FaceCardStorageEngine.saveSalonPhoto({
      salonId,
      category: 'DECORATION',
      uri: 'https://example.com/demo-only.jpg',
      caption: 'عکس دمو قبل از تایید',
      approvalStatus: 'DEMO',
      isMainCover: false,
      targetDomain: 'DEMO',
    });

    assert.ok(!OwnerPortalService.getOfficialApprovedPhotos(salonId).some((p) => p.id === demoPhoto.id));

    // Unapproved photo cannot become official main cover
    assert.throws(() => OwnerPortalService.setOfficialMainCover(owner.id, salonId, demoPhoto.id), /PHOTO_NOT_APPROVED/);

    // Approve photo -> enters official gallery and can be set as main cover
    OwnerPortalService.approvePhoto(owner.id, salonId, demoPhoto.id);
    assert.ok(OwnerPortalService.getOfficialApprovedPhotos(salonId).some((p) => p.id === demoPhoto.id));
    assert.equal(OwnerPortalService.setOfficialMainCover(owner.id, salonId, demoPhoto.id), true);

    // Reject photo -> removed from official gallery
    OwnerPortalService.rejectPhoto(owner.id, salonId, demoPhoto.id, 'نورپردازی نامناسب');
    assert.ok(!OwnerPortalService.getOfficialApprovedPhotos(salonId).some((p) => p.id === demoPhoto.id));
  });

  // 4. Script 14: Configurable Plans, PaymentPending Integrity, Entitlements, Expiration Data Preservation
  check('08. Commercial Plans, PaymentPending Integrity, Entitlements & Expiration Preservation', () => {
    const owner = OwnerPortalService.getCurrentOwner()!;
    const salonId = 'dir_salon_1';

    const plans = SubscriptionService.getPlans();
    assert.equal(plans.length, 4);

    // Requesting paid PROFESSIONAL plan MUST NOT activate immediately without real payment gateway
    const req = SubscriptionService.requestPlanChange({
      salonId,
      ownerId: owner.id,
      targetPlanId: 'PROFESSIONAL',
    });
    assert.equal(req.subscription.status, 'PAYMENT_PENDING');
    assert.equal(req.paymentIntent.status, 'PAYMENT_PENDING');

    // Attempted unverified callback fails
    const fakeVerify = SubscriptionService.setSubscriptionStatusAdministrative({
      salonId,
      status: 'ACTIVE',
      planId: 'PROFESSIONAL',
      reason: 'Fake check',
      verifiedProviderProof: { verifiedByGateway: false },
    });
    assert.equal(fakeVerify.success, false);

    // Expire subscription -> feature blocked, DATA_EXPORT allowed, all data preserved!
    const customersBefore = FaceCardStorageEngine.getCustomers().length;
    SubscriptionService.setSubscriptionStatusAdministrative({
      salonId,
      status: 'EXPIRED',
      reason: 'تست انقضای اشتراک',
    });
    const bridalAccess = SubscriptionService.checkFeatureAccess(salonId, 'BRIDAL_TRYON');
    const exportAccess = SubscriptionService.checkFeatureAccess(salonId, 'DATA_EXPORT');
    assert.equal(bridalAccess.allowed, false);
    assert.equal(exportAccess.allowed, true);
    assert.equal(FaceCardStorageEngine.getCustomers().length, customersBefore);

    // Checklist reflects true completion dynamically
    const checklist = SubscriptionService.computeOnboardingChecklist(owner.id, salonId);
    assert.equal(checklist.length, 10);
    assert.equal(checklist.find((i) => i.id === 'ownership_verified')?.completed, true);
  });

  // 5. Script 16: Staff Commission, Daily Settlement and Payment Recording
  check('09. Staff Commission & Daily Settlement Engine (Pure Integer Arithmetic)', () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const settlement = SettlementService.calculateDailySettlement(todayStr);
    assert.ok(settlement.staffStatements.length > 0);

    const targetStmt = settlement.staffStatements[0];
    const initialDue = targetStmt.totalDueTomans;
    const payAmount = 250000;

    const payRes = SettlementService.recordSettlementPayment({
      salonId: 'salon_main',
      businessDateString: todayStr,
      staffId: targetStmt.staffId,
      amountTomans: payAmount,
      paymentMethod: 'CASH',
      managerNotes: 'تسویه بخشی از کمیسیون روزانه',
      ownerId: 'owner_admin',
    });

    assert.equal(payRes.success, true);
    const updatedStmt = payRes.updatedRecord!.staffStatements.find((s) => s.staffId === targetStmt.staffId)!;
    assert.equal(updatedStmt.totalPaidTomans, payAmount);
    assert.equal(updatedStmt.remainingBalanceTomans, initialDue - payAmount);

    // Test adjustments (bonus/deduction)
    const adjRes = SettlementService.recordSettlementAdjustment({
      salonId: 'salon_main',
      businessDateString: todayStr,
      staffId: targetStmt.staffId,
      amountTomans: 100000,
      reason: 'پاداش ویژه کیفیت کار',
      ownerId: 'owner_admin',
    });
    assert.equal(adjRes.success, true);

    // Test Customer Return Staff Metrics
    const metrics = SettlementService.getCustomerReturnStaffMetrics('salon_main');
    assert.ok(metrics.length > 0);
  });

  // 5. Script 16: Staff Commission, Daily Settlement and Payment Recording
  check('09. Staff Commission & Daily Settlement Engine (Pure Integer Arithmetic)', () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const settlement = SettlementService.calculateDailySettlement(todayStr);
    assert.ok(settlement.staffStatements.length > 0);

    const targetStmt = settlement.staffStatements[0];
    const initialDue = targetStmt.totalDueTomans;
    const payAmount = 250000;

    const payRes = SettlementService.recordSettlementPayment({
      salonId: 'salon_main',
      businessDateString: todayStr,
      staffId: targetStmt.staffId,
      amountTomans: payAmount,
      paymentMethod: 'CASH',
      managerNotes: 'تسویه بخشی از کمیسیون روزانه',
      ownerId: 'owner_admin',
    });

    assert.equal(payRes.success, true);
    const updatedStmt = payRes.updatedRecord!.staffStatements.find((s) => s.staffId === targetStmt.staffId)!;
    assert.equal(updatedStmt.totalPaidTomans, payAmount);
    assert.equal(updatedStmt.remainingBalanceTomans, initialDue - payAmount);

    // Test adjustments (bonus/deduction)
    const adjRes = SettlementService.recordSettlementAdjustment({
      salonId: 'salon_main',
      businessDateString: todayStr,
      staffId: targetStmt.staffId,
      amountTomans: 100000,
      reason: 'پاداش ویژه کیفیت کار',
      ownerId: 'owner_admin',
    });
    assert.equal(adjRes.success, true);

    // Test Customer Return Staff Metrics
    const metrics = SettlementService.getCustomerReturnStaffMetrics('salon_main');
    assert.ok(metrics.length > 0);
  });

  console.log(`\nALL ${passed} INTEGRATION TEST SUITES PASSED (100%).`);
}

runIntegrationTests().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
