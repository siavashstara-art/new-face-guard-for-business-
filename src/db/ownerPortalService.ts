import {
  OwnerAccount,
  OwnerSession,
  SalonClaimRequest,
  ClaimStatus,
  VerificationMethod,
  OfficialSalonProfile,
  ProfileAuditEntry,
  SalonPhoto,
  SalonPhotoCategory,
  DirectorySalon,
} from '../types';
import { FaceCardStorageEngine } from './storage';

const OWNER_STORAGE_KEYS = {
  ACCOUNTS: 'facecard_owner_accounts_v5',
  SESSION: 'facecard_owner_session_v5',
  CLAIMS: 'facecard_salon_claims_v5',
  OFFICIAL_PROFILES: 'facecard_official_profiles_v5',
  AUDIT_LOG: 'facecard_audit_log_v5',
};

/**
 * Cryptographic Password Helper (WebCrypto PBKDF2 with fallback to deterministic Node/Web SHA-256)
 * NEVER uses fixed passwords or hardcoded credentials.
 */
async function hashPasswordWithSalt(password: string, saltHex: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  const encoder = new TextEncoder();
  if (subtle) {
    const keyMaterial = await subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const bits = await subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encoder.encode(saltHex),
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return Array.from(new Uint8Array(bits))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  throw new Error('CRYPTO_UNAVAILABLE: WebCrypto subtle API is required for password hashing.');
}

function generateSaltHex(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export interface AuthBackendCapability {
  mode: 'LOCAL_DEVICE_ONLY' | 'REMOTE_BACKEND_CONNECTED';
  supportsMultiUserProductionSecurity: boolean;
  requiresBackendNote: string;
}

export class OwnerPortalService {
  static getAuthBackendCapability(): AuthBackendCapability {
    return {
      mode: 'LOCAL_DEVICE_ONLY',
      supportsMultiUserProductionSecurity: false,
      requiresBackendNote:
        'احراز هویت فعلی صرفاً در حافظه محلی دستگاه با رمزنگاری PBKDF2 انجام می‌شود. برای امنیت چندکاربره تجاری، اتصال به سرور احراز هویت (JWT / Firebase Auth / OAuth2) و بازیابی پیامکی رمز الزامی است.',
    };
  }

  // --- Owner Accounts & Local Session ---
  static getAccounts(): OwnerAccount[] {
    try {
      const raw = localStorage.getItem(OWNER_STORAGE_KEYS.ACCOUNTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private static saveAccounts(accounts: OwnerAccount[]): void {
    localStorage.setItem(OWNER_STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }

  static getCurrentSession(): OwnerSession | null {
    try {
      const raw = localStorage.getItem(OWNER_STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  static getCurrentOwner(): OwnerAccount | null {
    const session = this.getCurrentSession();
    if (!session) return null;
    return this.getAccounts().find((a) => a.id === session.ownerId) || null;
  }

  static async registerOwner(params: {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
  }): Promise<{ success: boolean; owner?: OwnerAccount; error?: string }> {
    const email = params.email.trim().toLowerCase();
    const phone = params.phoneNumber.trim();
    if (!params.fullName.trim() || !email || !phone || params.password.length < 8) {
      return {
        success: false,
        error: 'لطفاً نام کامل، ایمیل، شماره تماس و رمز عبور حداقل ۸ کاراکتری وارد نمایید.',
      };
    }

    const accounts = this.getAccounts();
    if (accounts.some((a) => a.email === email || a.phoneNumber === phone)) {
      return {
        success: false,
        error: 'حساب کاربری با این ایمیل یا شماره تماس قبلاً ثبت شده است.',
      };
    }

    const salt = generateSaltHex();
    const passwordHash = await hashPasswordWithSalt(params.password, salt);

    const newOwner: OwnerAccount = {
      id: `owner_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      fullName: params.fullName.trim(),
      email,
      phoneNumber: phone,
      passwordHash,
      passwordSalt: salt,
      status: 'ACTIVE',
      role: 'OWNER',
      associatedSalonIds: [],
      verifiedSalonIds: [],
      createdAtTimestamp: Date.now(),
      lastLoginTimestamp: Date.now(),
    };

    accounts.unshift(newOwner);
    this.saveAccounts(accounts);

    const session: OwnerSession = {
      ownerId: newOwner.id,
      fullName: newOwner.fullName,
      email: newOwner.email,
      tokenIssuedAt: Date.now(),
      isLocalDeviceOnly: true,
    };
    localStorage.setItem(OWNER_STORAGE_KEYS.SESSION, JSON.stringify(session));

    return { success: true, owner: newOwner };
  }

  static async signInOwner(
    identifier: string,
    password: string
  ): Promise<{ success: boolean; owner?: OwnerAccount; error?: string }> {
    const idNorm = identifier.trim().toLowerCase();
    const accounts = this.getAccounts();
    const account = accounts.find(
      (a) => a.email === idNorm || a.phoneNumber === identifier.trim()
    );

    if (!account) {
      return {
        success: false,
        error: 'حساب مالکی با این مشخصات یافت نشد. ابتدا ثبت‌نام کنید.',
      };
    }

    if (account.status === 'SUSPENDED') {
      return {
        success: false,
        error: 'این حساب مسدود شده است. با پشتیبانی تماس بگیرید.',
      };
    }

    const attemptedHash = await hashPasswordWithSalt(password, account.passwordSalt);
    if (attemptedHash !== account.passwordHash) {
      return {
        success: false,
        error: 'ایمیل/تلفن یا رمز عبور نادرست است.',
      };
    }

    account.lastLoginTimestamp = Date.now();
    this.saveAccounts(accounts);

    const session: OwnerSession = {
      ownerId: account.id,
      fullName: account.fullName,
      email: account.email,
      tokenIssuedAt: Date.now(),
      isLocalDeviceOnly: true,
    };
    localStorage.setItem(OWNER_STORAGE_KEYS.SESSION, JSON.stringify(session));

    return { success: true, owner: account };
  }

  static signOutOwner(): void {
    localStorage.removeItem(OWNER_STORAGE_KEYS.SESSION);
  }

  static requestPasswordRecovery(identifier: string): { supported: false; message: string } {
    return {
      supported: false,
      message: `بازیابی رمز عبور برای «${identifier}» نیازمند سرویس ارسال ایمیل/پیامک سرور است و در حالت محلی آفلاین غیرفعال می‌باشد.`,
    };
  }

  // --- Data-layer Tenant Isolation Guard ---
  static assertOwnerAuthorizedForSalon(ownerId: string, salonId: string): OwnerAccount {
    const owner = this.getAccounts().find((a) => a.id === ownerId);
    if (!owner) {
      throw new Error('UNAUTHORIZED_TENANT_ACCESS: حساب مالک معتبر نیست.');
    }
    if (!owner.verifiedSalonIds.includes(salonId)) {
      throw new Error(
        `UNAUTHORIZED_TENANT_ACCESS: شما مجوز تاییدشده برای مدیریت سالن (${salonId}) را ندارید.`
      );
    }
    return owner;
  }

  // --- Audit Logging ---
  static getAuditLogs(salonId?: string): ProfileAuditEntry[] {
    try {
      const raw = localStorage.getItem(OWNER_STORAGE_KEYS.AUDIT_LOG);
      const list: ProfileAuditEntry[] = raw ? JSON.parse(raw) : [];
      return salonId ? list.filter((e) => e.salonId === salonId) : list;
    } catch {
      return [];
    }
  }

  static recordAudit(entry: Omit<ProfileAuditEntry, 'id' | 'timestamp'>): ProfileAuditEntry {
    const logs = this.getAuditLogs();
    const created: ProfileAuditEntry = {
      ...entry,
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
    };
    logs.unshift(created);
    localStorage.setItem(OWNER_STORAGE_KEYS.AUDIT_LOG, JSON.stringify(logs));
    return created;
  }

  // --- Salon Claim Workflow ---
  static getClaims(ownerId?: string): SalonClaimRequest[] {
    try {
      const raw = localStorage.getItem(OWNER_STORAGE_KEYS.CLAIMS);
      const list: SalonClaimRequest[] = raw ? JSON.parse(raw) : [];
      return ownerId ? list.filter((c) => c.ownerId === ownerId) : list;
    } catch {
      return [];
    }
  }

  private static saveClaims(claims: SalonClaimRequest[]): void {
    localStorage.setItem(OWNER_STORAGE_KEYS.CLAIMS, JSON.stringify(claims));
  }

  static submitSalonClaim(params: {
    ownerId: string;
    salon: DirectorySalon;
    contactPerson: string;
    phoneNumber: string;
    email?: string;
    verificationMethod: VerificationMethod;
    evidenceReference: string;
    verificationNotes: string;
  }): { success: boolean; claim?: SalonClaimRequest; error?: string } {
    const accounts = this.getAccounts();
    const owner = accounts.find((a) => a.id === params.ownerId);
    if (!owner) {
      return { success: false, error: 'برای ثبت درخواست مالکیت ابتدا وارد حساب کاربری شوید.' };
    }

    if (!params.contactPerson.trim() || !params.phoneNumber.trim() || !params.evidenceReference.trim()) {
      return {
        success: false,
        error: 'نام رابط، شماره تماس و مرجع احراز هویت (شماره جواز / کد بیو / تاییدیه) الزامی است.',
      };
    }

    const claims = this.getClaims();
    const activeExisting = claims.find(
      (c) =>
        c.ownerId === params.ownerId &&
        c.salonId === params.salon.id &&
        (c.status === 'PENDING' || c.status === 'UNDER_REVIEW' || c.status === 'APPROVED')
    );

    if (activeExisting) {
      return {
        success: false,
        error: `درخواست فعالی با وضعیت (${activeExisting.status}) برای این سالن از پیش ثبت شده است.`,
      };
    }

    const newClaim: SalonClaimRequest = {
      id: `claim_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      ownerId: owner.id,
      ownerName: owner.fullName,
      salonId: params.salon.id,
      salonName: params.salon.name,
      contactPerson: params.contactPerson.trim(),
      phoneNumber: params.phoneNumber.trim(),
      email: params.email?.trim(),
      verificationMethod: params.verificationMethod,
      evidenceReference: params.evidenceReference.trim(),
      verificationNotes: params.verificationNotes.trim(),
      status: 'PENDING',
      submittedAtTimestamp: Date.now(),
      updatedAtTimestamp: Date.now(),
    };

    claims.unshift(newClaim);
    this.saveClaims(claims);

    if (!owner.associatedSalonIds.includes(params.salon.id)) {
      owner.associatedSalonIds.push(params.salon.id);
      this.saveAccounts(accounts);
    }

    // Mark directory entry as CLAIM_PENDING without granting ownership
    const directory = FaceCardStorageEngine.getDirectorySalons();
    const dirItem = directory.find((d) => d.id === params.salon.id);
    if (dirItem && dirItem.verificationStatus === 'UNVERIFIED') {
      dirItem.verificationStatus = 'CLAIM_PENDING';
      FaceCardStorageEngine.saveDirectorySalons(directory);
    }

    this.recordAudit({
      salonId: params.salon.id,
      actorOwnerId: owner.id,
      actorName: owner.fullName,
      domain: 'CLAIM',
      action: 'SUBMIT_CLAIM',
      newValue: `${params.verificationMethod}: ${params.evidenceReference}`,
    });

    return { success: true, claim: newClaim };
  }

  /**
   * Explicit verification workflow transition.
   * NOTE: Only APPROVED grants owner authorization & activates Official Salon Workspace.
   */
  static updateClaimStatus(
    claimId: string,
    newStatus: ClaimStatus,
    reviewerNote: string
  ): { success: boolean; claim?: SalonClaimRequest; officialProfile?: OfficialSalonProfile } {
    const claims = this.getClaims();
    const claim = claims.find((c) => c.id === claimId);
    if (!claim) return { success: false };

    const oldStatus = claim.status;
    claim.status = newStatus;
    claim.reviewerNote = reviewerNote;
    claim.updatedAtTimestamp = Date.now();
    this.saveClaims(claims);

    this.recordAudit({
      salonId: claim.salonId,
      actorOwnerId: claim.ownerId,
      actorName: 'بررسی‌کننده احراز هویت',
      domain: 'CLAIM',
      action: 'CLAIM_STATUS_CHANGE',
      field: 'status',
      oldValue: oldStatus,
      newValue: newStatus,
    });

    let officialProfile: OfficialSalonProfile | undefined;

    const accounts = this.getAccounts();
    const owner = accounts.find((a) => a.id === claim.ownerId);

    if (newStatus === 'APPROVED' && owner) {
      if (!owner.verifiedSalonIds.includes(claim.salonId)) {
        owner.verifiedSalonIds.push(claim.salonId);
      }
      this.saveAccounts(accounts);

      // Update directory verification flag safely
      const directory = FaceCardStorageEngine.getDirectorySalons();
      const dirSalon = directory.find((d) => d.id === claim.salonId);
      if (dirSalon) {
        dirSalon.isVerified = true;
        dirSalon.verificationStatus = 'VERIFIED';
        dirSalon.lastVerificationDate = Date.now();
        FaceCardStorageEngine.saveDirectorySalons(directory);
        officialProfile = this.ensureOfficialProfileFromDirectory(owner.id, dirSalon);
      }
    } else if (newStatus === 'REJECTED' && owner) {
      owner.verifiedSalonIds = owner.verifiedSalonIds.filter((id) => id !== claim.salonId);
      this.saveAccounts(accounts);
    }

    return { success: true, claim, officialProfile };
  }

  // --- Official Salon Workspace (Strictly Separate from Public Directory & Demo) ---
  static getAllOfficialProfiles(): OfficialSalonProfile[] {
    try {
      const raw = localStorage.getItem(OWNER_STORAGE_KEYS.OFFICIAL_PROFILES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  static getOfficialProfileForOwner(ownerId: string, salonId: string): OfficialSalonProfile | null {
    this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    return this.getAllOfficialProfiles().find((p) => p.salonId === salonId) || null;
  }

  private static ensureOfficialProfileFromDirectory(
    ownerId: string,
    dir: DirectorySalon
  ): OfficialSalonProfile {
    const profiles = this.getAllOfficialProfiles();
    const existing = profiles.find((p) => p.salonId === dir.id);
    if (existing) return existing;

    const created: OfficialSalonProfile = {
      salonId: dir.id,
      sourceDirectoryId: dir.id,
      ownerId,
      name: dir.name,
      category: dir.category,
      city: dir.city,
      district: dir.district,
      neighborhood: dir.neighborhood,
      address: dir.address,
      phoneNumber: dir.phoneNumber,
      email: dir.email || '',
      website: dir.website || '',
      instagramHandle: dir.instagramHandle || '',
      telegramHandle: '',
      otherSocialLinks: dir.otherSocialLinks || [],
      workingDays: dir.workingDays || [1, 2, 3, 4, 6],
      openTime: dir.openTime || '10:00',
      closeTime: dir.closeTime || '20:00',
      description: dir.description || '',
      approvedPhotoIds: [],
      dataSourcePreserved: dir.dataSource || 'دایرکتوری عمومی تهران',
      verificationStatus: 'VERIFIED',
      activatedAtTimestamp: Date.now(),
      updatedAtTimestamp: Date.now(),
    };

    profiles.unshift(created);
    localStorage.setItem(OWNER_STORAGE_KEYS.OFFICIAL_PROFILES, JSON.stringify(profiles));
    return created;
  }

  /**
   * Updates ONLY the owner-approved Official Profile and writes field-level Audit Logs.
   * Preserves original Public Directory record & dataSource untouched!
   */
  static updateOfficialProfile(
    ownerId: string,
    updated: OfficialSalonProfile
  ): OfficialSalonProfile {
    const owner = this.assertOwnerAuthorizedForSalon(ownerId, updated.salonId);
    const profiles = this.getAllOfficialProfiles();
    const idx = profiles.findIndex((p) => p.salonId === updated.salonId);
    const prev = idx !== -1 ? profiles[idx] : null;

    const trackedFields: (keyof OfficialSalonProfile)[] = [
      'name',
      'category',
      'address',
      'phoneNumber',
      'email',
      'website',
      'instagramHandle',
      'openTime',
      'closeTime',
      'description',
    ];

    if (prev) {
      for (const field of trackedFields) {
        const oldVal = String(prev[field] ?? '');
        const newVal = String(updated[field] ?? '');
        if (oldVal !== newVal) {
          this.recordAudit({
            salonId: updated.salonId,
            actorOwnerId: owner.id,
            actorName: owner.fullName,
            domain: 'PROFILE',
            action: 'UPDATE_FIELD',
            field: String(field),
            oldValue: oldVal,
            newValue: newVal,
          });
        }
      }
    }

    const nextProfile: OfficialSalonProfile = {
      ...updated,
      updatedAtTimestamp: Date.now(),
    };

    if (idx !== -1) {
      profiles[idx] = nextProfile;
    } else {
      profiles.unshift(nextProfile);
    }
    localStorage.setItem(OWNER_STORAGE_KEYS.OFFICIAL_PROFILES, JSON.stringify(profiles));
    return nextProfile;
  }

  // --- Photograph Approval Boundaries (Owner-only, strict separation of DEMO vs OFFICIAL) ---
  static getSalonPhotosForOwner(ownerId: string, salonId: string): SalonPhoto[] {
    this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    return FaceCardStorageEngine.getSalonPhotos(salonId);
  }

  /**
   * Returns ONLY photos explicitly approved by the salon owner for the Official Profile.
   * NEVER auto-publishes DEMO, PENDING_APPROVAL, or REJECTED photos.
   */
  static getOfficialApprovedPhotos(salonId: string): SalonPhoto[] {
    return FaceCardStorageEngine.getSalonPhotos(salonId).filter(
      (p) => p.approvalStatus === 'APPROVED' || p.approvalStatus === 'OFFICIAL'
    );
  }

  static approvePhoto(ownerId: string, salonId: string, photoId: string): SalonPhoto | null {
    const owner = this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    const photo = FaceCardStorageEngine.getSalonPhotos(salonId).find((p) => p.id === photoId);
    if (!photo) return null;

    const updated: SalonPhoto = {
      ...photo,
      approvalStatus: 'OFFICIAL',
      approvedByOwnerId: owner.id,
      approvedAtTimestamp: Date.now(),
      targetDomain: 'OFFICIAL',
      rejectionReason: undefined,
    };
    FaceCardStorageEngine.updateSalonPhoto(updated);
    this.syncOfficialApprovedPhotos(owner.id, salonId);

    this.recordAudit({
      salonId,
      actorOwnerId: owner.id,
      actorName: owner.fullName,
      domain: 'PHOTO',
      action: 'APPROVE_PHOTO',
      field: photoId,
      oldValue: photo.approvalStatus,
      newValue: 'OFFICIAL',
    });

    return updated;
  }

  static rejectPhoto(
    ownerId: string,
    salonId: string,
    photoId: string,
    reason: string
  ): SalonPhoto | null {
    const owner = this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    const photo = FaceCardStorageEngine.getSalonPhotos(salonId).find((p) => p.id === photoId);
    if (!photo) return null;

    const updated: SalonPhoto = {
      ...photo,
      approvalStatus: 'REJECTED',
      isMainCover: false,
      rejectionReason: reason || 'رد شده توسط مالک سالن',
      targetDomain: 'DEMO',
    };
    FaceCardStorageEngine.updateSalonPhoto(updated);
    this.syncOfficialApprovedPhotos(owner.id, salonId);

    this.recordAudit({
      salonId,
      actorOwnerId: owner.id,
      actorName: owner.fullName,
      domain: 'PHOTO',
      action: 'REJECT_PHOTO',
      field: photoId,
      oldValue: photo.approvalStatus,
      newValue: `REJECTED: ${updated.rejectionReason}`,
    });

    return updated;
  }

  static setOfficialMainCover(ownerId: string, salonId: string, photoId: string): boolean {
    const owner = this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    const photo = FaceCardStorageEngine.getSalonPhotos(salonId).find((p) => p.id === photoId);
    if (!photo) return false;
    if (photo.approvalStatus !== 'APPROVED' && photo.approvalStatus !== 'OFFICIAL') {
      throw new Error('PHOTO_NOT_APPROVED: تنها تصاویر تایید شده توسط مالک می‌توانند کاور رسمی شوند.');
    }

    const updated: SalonPhoto = { ...photo, isMainCover: true };
    FaceCardStorageEngine.updateSalonPhoto(updated);

    const profile = this.getOfficialProfileForOwner(ownerId, salonId);
    if (profile) {
      profile.mainCoverPhotoId = photoId;
      this.updateOfficialProfile(ownerId, profile);
    }

    this.recordAudit({
      salonId,
      actorOwnerId: owner.id,
      actorName: owner.fullName,
      domain: 'PHOTO',
      action: 'SET_OFFICIAL_COVER',
      newValue: photoId,
    });

    return true;
  }

  static updatePhotoMetadata(
    ownerId: string,
    salonId: string,
    photoId: string,
    patch: { category?: SalonPhotoCategory; caption?: string; uri?: string }
  ): SalonPhoto | null {
    const owner = this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    const photo = FaceCardStorageEngine.getSalonPhotos(salonId).find((p) => p.id === photoId);
    if (!photo) return null;

    const updated: SalonPhoto = {
      ...photo,
      category: patch.category ?? photo.category,
      caption: patch.caption ?? photo.caption,
      uri: patch.uri ?? photo.uri,
    };
    FaceCardStorageEngine.updateSalonPhoto(updated);

    this.recordAudit({
      salonId,
      actorOwnerId: owner.id,
      actorName: owner.fullName,
      domain: 'PHOTO',
      action: 'EDIT_PHOTO_METADATA',
      field: photoId,
      newValue: `${updated.category} | ${updated.caption || ''}`,
    });

    return updated;
  }

  static deletePhotoAsOwner(ownerId: string, salonId: string, photoId: string): void {
    const owner = this.assertOwnerAuthorizedForSalon(ownerId, salonId);
    const photo = FaceCardStorageEngine.getSalonPhotos(salonId).find((p) => p.id === photoId);
    if (!photo) return;
    FaceCardStorageEngine.deleteSalonPhoto(photoId);
    this.syncOfficialApprovedPhotos(owner.id, salonId);

    this.recordAudit({
      salonId,
      actorOwnerId: owner.id,
      actorName: owner.fullName,
      domain: 'PHOTO',
      action: 'DELETE_PHOTO',
      oldValue: photoId,
    });
  }

  private static syncOfficialApprovedPhotos(ownerId: string, salonId: string): void {
    const profiles = this.getAllOfficialProfiles();
    const profile = profiles.find((p) => p.salonId === salonId && p.ownerId === ownerId);
    if (!profile) return;
    const approvedIds = this.getOfficialApprovedPhotos(salonId).map((p) => p.id);
    profile.approvedPhotoIds = approvedIds;
    if (profile.mainCoverPhotoId && !approvedIds.includes(profile.mainCoverPhotoId)) {
      profile.mainCoverPhotoId = approvedIds[0];
    }
    profile.updatedAtTimestamp = Date.now();
    localStorage.setItem(OWNER_STORAGE_KEYS.OFFICIAL_PROFILES, JSON.stringify(profiles));
  }
}
