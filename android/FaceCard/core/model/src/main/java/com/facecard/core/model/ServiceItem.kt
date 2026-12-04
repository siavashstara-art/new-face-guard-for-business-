package com.facecard.core.model

/**
 * Service and pricing domain model.
 */
data class ServiceItem(
    val id: String,
    val name: String,
    val category: ServiceCategory,
    val durationMinutes: Int,
    val priceTomans: Long,
    val isActive: Boolean = true,
    val description: String = ""
) {
    enum class ServiceCategory(val displayNameEn: String, val displayNameFa: String) {
        HAIR("Hair & Styling", "مو و استایل"),
        BEARD_FACIAL("Beard & Facial Care", "اصلاح صورت و ریش"),
        COLORING("Hair Coloring & Highlights", "رنگ، مش و لایت"),
        SKINCARE("Skincare & Facial", "پاکسازی و مراقبت پوست"),
        GROOMING("Grooming & Treatments", "گریم و خدمات تخصصی"),
        PACKAGE("VIP Packages", "پکیج‌های اختصاصی")
    }
}
