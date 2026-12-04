package com.facecard.core.model

/**
 * Defines the business domains supported architecturally by the FaceCard platform.
 * Notice: Only SALON_BEAUTY is enabled in V1. Other domains are future plugins.
 */
enum class BusinessDomain(
    val domainKey: String,
    val displayNameEn: String,
    val displayNameFa: String,
    val isEnabledInV1: Boolean
) {
    SALON_BEAUTY("salon_beauty", "Beauty & Barber Salons", "سالن‌های زیبایی و پیرایش", true),
    BRIDAL_GROOM("bridal_groom", "Bridal & Groom Virtual Fitting", "پوشاک و خدمات عروس و داماد", false),
    WEDDING_HALL("wedding_hall", "Wedding Halls & Events", "تالارهای پذیرایی و مراسم", false),
    DECOR_MATE("decor_mate", "DecorMate Interior Design", "دکورمیت و طراحی دکوراسیون", false),
    BEAUTY_CLINIC("beauty_clinic", "Beauty & Botox Clinics", "کلینیک‌های زیبایی و بوتاکس", false),
    COSMETIC_DENTISTRY("cosmetic_dentistry", "Cosmetic Dentistry", "دندانپزشکی زیبایی", false),
    SELF_MODELING("self_modeling", "Self-Modeling Studio", "مدلینگ فردی و استایل", false),
    FASHION_ADS("fashion_ads", "Fashion & Clothing Advertising", "تبلیغات مد و پوشاک", false)
}
