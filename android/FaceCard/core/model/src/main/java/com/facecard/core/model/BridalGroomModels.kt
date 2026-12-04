package com.facecard.core.model

/**
 * Bridal & Groom Outfit model for the BridalGroomExperience module.
 */
data class BridalGroomOutfit(
    val id: String,
    val title: String,
    val titleFa: String,
    val category: OutfitCategory,
    val styleType: String,
    val imageUrl: String,
    val designer: String = "استودیو فیس‌کارت",
    val description: String = "",
    val rentalPriceTomans: Long = 0L,
    val isAvailable: Boolean = true
) {
    enum class OutfitCategory(val displayNameEn: String, val displayNameFa: String) {
        BRIDAL_GOWN("Bridal Gown", "لباس عروس"),
        GROOM_SUIT("Groom Tuxedo & Suit", "کت‌وشلوار و تاکسیدو داماد"),
        VEIL_ACCESSORY("Veils & Accessories", "تور، تاج و اکسسوری"),
        CEREMONIAL_CLOAK("Ceremonial Cloaks", "عبا و شنل مجلسی")
    }
}

/**
 * Saved visual look associated with a specific customer.
 */
data class SavedLook(
    val id: String,
    val customerId: String,
    val customerName: String,
    val outfitId: String,
    val outfitTitle: String,
    val originalPhotoUri: String,
    val processedLookUri: String,
    val isRealAiProcessed: Boolean,
    val processingEngineNote: String,
    val stylistNotes: String = "",
    val savedTimestamp: Long = System.currentTimeMillis()
)
