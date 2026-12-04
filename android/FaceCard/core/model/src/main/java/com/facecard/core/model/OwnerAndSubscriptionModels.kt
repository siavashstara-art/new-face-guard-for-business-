package com.facecard.core.model

/**
 * Scripts 10-14 Android Parity Models:
 * Tehran Salon Directory, On-Site Photography, Sales CRM, Owner Portal, Claims, and Commercial Subscriptions.
 */
enum class DirectoryVerificationStatus { VERIFIED, UNVERIFIED, CLAIM_PENDING }

enum class PhotoApprovalStatus { DEMO, PENDING_APPROVAL, APPROVED, REJECTED, OFFICIAL }

enum class ClaimStatus { PENDING, UNDER_REVIEW, ADDITIONAL_INFO_REQUIRED, APPROVED, REJECTED }

enum class SubscriptionStatus { TRIAL, ACTIVE, PAYMENT_PENDING, EXPIRED, SUSPENDED, CANCELLED }

enum class PlanId { FREE_DEMO, BASIC, PROFESSIONAL, PREMIUM }

enum class FeatureKey {
    CUSTOMER_RETURN,
    STAFF_MANAGEMENT,
    APPOINTMENT_CONFLICT,
    BRIDAL_TRYON,
    PERFECT_SKIN_HAIR,
    OFFICIAL_GALLERY,
    DATA_EXPORT,
    UNLIMITED_REPORTS
}

data class DirectorySalon(
    val id: String,
    val name: String,
    val category: Gender,
    val city: String,
    val district: String,
    val neighborhood: String,
    val address: String,
    val phoneNumber: String,
    val email: String? = null,
    val website: String? = null,
    val instagramHandle: String? = null,
    val openTime: String = "",
    val closeTime: String = "",
    val dataSource: String = "Public Directory",
    val verificationStatus: DirectoryVerificationStatus = DirectoryVerificationStatus.UNVERIFIED,
    val isVerified: Boolean = false
)

data class SalonPhoto(
    val id: String,
    val salonId: String,
    val category: String,
    val uri: String,
    val caption: String = "",
    val approvalStatus: PhotoApprovalStatus = PhotoApprovalStatus.DEMO,
    val isMainCover: Boolean = false,
    val rejectionReason: String? = null,
    val approvedByOwnerId: String? = null
)

data class OwnerClaimRequest(
    val id: String,
    val ownerId: String,
    val salonId: String,
    val contactPerson: String,
    val phoneNumber: String,
    val verificationMethod: String,
    val evidenceReference: String,
    val status: ClaimStatus = ClaimStatus.PENDING
)

data class CommercialPlan(
    val id: PlanId,
    val nameEn: String,
    val nameFa: String,
    val monthlyPriceTomans: Long,
    val durationDays: Int,
    val maxStaff: Int,
    val maxMonthlyAppointments: Int,
    val maxPhotos: Int,
    val maxGalleryImages: Int,
    val enabledFeatures: List<FeatureKey>
)

data class SalonSubscription(
    val id: String,
    val salonId: String,
    val planId: PlanId,
    val status: SubscriptionStatus,
    val startDate: Long,
    val expirationDate: Long,
    val enabledFeatures: List<FeatureKey>
)
