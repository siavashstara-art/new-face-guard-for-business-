package com.facecard.core.model

/**
 * Customer loyalty tiers based on lifetime spend and return history.
 */
enum class LoyaltyTier(
    val titleEn: String,
    val titleFa: String,
    val minimumPoints: Int,
    val discountPercent: Int
) {
    BRONZE("Bronze", "برنزی", 0, 0),
    SILVER("Silver", "نقره‌ای", 100, 5),
    GOLD("Gold", "طلایی", 300, 10),
    VIP("VIP Diamond", "مشتری الماس VIP", 700, 15);

    companion object {
        fun fromPoints(points: Int): LoyaltyTier {
            return when {
                points >= VIP.minimumPoints -> VIP
                points >= GOLD.minimumPoints -> GOLD
                points >= SILVER.minimumPoints -> SILVER
                else -> BRONZE
            }
        }
    }
}
