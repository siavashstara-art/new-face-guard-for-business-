package com.facecard.core.model

/**
 * Customer domain model with complete profile, return tracking metadata, and loyalty tier.
 */
data class Customer(
    val id: String,
    val fullName: String,
    val phoneNumber: String,
    val instagramId: String? = null,
    val gender: Gender = Gender.UNISEX,
    val notes: String = "",
    val formulaOrPreferences: String = "",
    val allergies: String = "",
    val isVip: Boolean = false,
    val expectedReturnIntervalDays: Int = 21,
    val lastVisitTimestamp: Long? = null,
    val totalVisitsCount: Int = 0,
    val totalSpendTomans: Long = 0L,
    val loyaltyPoints: Int = 0,
    val loyaltyTier: LoyaltyTier = LoyaltyTier.BRONZE,
    val createdAtTimestamp: Long = System.currentTimeMillis(),
    val isArchived: Boolean = false
) {
    enum class Gender {
        MEN,
        WOMEN,
        UNISEX
    }

    /**
     * Calculates days elapsed since the customer's last recorded visit.
     */
    fun getDaysSinceLastVisit(currentTime: Long = System.currentTimeMillis()): Int? {
        if (lastVisitTimestamp == null || lastVisitTimestamp <= 0) return null
        val diffMillis = currentTime - lastVisitTimestamp
        return (diffMillis / (1000 * 60 * 60 * 24)).toInt().coerceAtLeast(0)
    }

    /**
     * Determines if the customer is overdue for a return visit.
     */
    fun isOverdueForReturn(currentTime: Long = System.currentTimeMillis()): Boolean {
        val days = getDaysSinceLastVisit(currentTime) ?: return false
        return days > expectedReturnIntervalDays
    }
}
