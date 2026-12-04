package com.facecard.core.model

/**
 * Appointment domain model with lifecycle states and service references.
 */
data class Appointment(
    val id: String,
    val customerId: String,
    val customerName: String,
    val customerPhone: String,
    val serviceIds: List<String>,
    val serviceNames: List<String>,
    val startTimeTimestamp: Long,
    val estimatedDurationMinutes: Int,
    val status: AppointmentStatus = AppointmentStatus.SCHEDULED,
    val staffName: String = "مدیر سالن",
    val notes: String = "",
    val createdAtTimestamp: Long = System.currentTimeMillis()
) {
    enum class AppointmentStatus(val displayNameEn: String, val displayNameFa: String) {
        SCHEDULED("Scheduled", "برنامه‌ریزی شده"),
        CONFIRMED("Confirmed", "تأیید شده"),
        COMPLETED("Completed", "تکمیل شده"),
        CANCELLED("Cancelled", "لغو شده"),
        NO_SHOW("No Show", "عدم مراجعه")
    }

    val endTimeTimestamp: Long
        get() = startTimeTimestamp + (estimatedDurationMinutes * 60 * 1000L)
}
