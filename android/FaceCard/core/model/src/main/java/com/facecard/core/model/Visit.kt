package com.facecard.core.model

/**
 * Visit record generated when an appointment is completed or a walk-in is logged.
 * Real revenue calculations are strictly computed from these historical records.
 */
data class Visit(
    val id: String,
    val customerId: String,
    val customerName: String,
    val appointmentId: String? = null,
    val visitTimestamp: Long,
    val serviceIds: List<String>,
    val serviceNames: List<String>,
    val totalAmountTomans: Long,
    val staffName: String = "مدیر سالن",
    val technicalNotes: String = "",
    val loyaltyPointsEarned: Int = (totalAmountTomans / 10000).toInt()
)
