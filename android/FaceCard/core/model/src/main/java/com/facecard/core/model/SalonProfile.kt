package com.facecard.core.model

/**
 * Salon profile metadata and configuration.
 */
data class SalonProfile(
    val id: String = "default_salon",
    val name: String = "سالن زیبایی فیس‌کارت",
    val ownerName: String = "مدیریت سالن",
    val businessType: String = "سالن تخصصی زیبایی و استایل",
    val phoneNumber: String = "09121234567",
    val instagramHandle: String = "@facecard_salon",
    val address: String = "تهران، خیابان ولیعصر، برج سپهر، طبقه ۳",
    val workingHours: String = "۱۰:۰۰ صبح الی ۲۰:۰۰ شب",
    val returnThresholdDays: Int = 21,
    val currency: String = "تومان",
    val isRtlPreferred: Boolean = true
)
