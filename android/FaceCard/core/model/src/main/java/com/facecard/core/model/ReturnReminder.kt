package com.facecard.core.model

/**
 * Customer return reminder model.
 * Records the follow-up status for customers who haven't returned in their cycle.
 */
data class ReturnReminder(
    val id: String,
    val customerId: String,
    val customerName: String,
    val customerPhone: String,
    val lastVisitTimestamp: Long,
    val daysSinceLastVisit: Int,
    val expectedIntervalDays: Int,
    val status: FollowUpStatus = FollowUpStatus.PENDING,
    val channel: FollowUpChannel = FollowUpChannel.PHONE,
    val followUpNotes: String = "",
    val contactedTimestamp: Long? = null,
    val scheduledNextAppointmentId: String? = null
) {
    enum class FollowUpStatus(val displayNameEn: String, val displayNameFa: String) {
        PENDING("Pending", "در انتظار پیگیری"),
        CONTACTED("Contacted", "پیگیری انجام شد"),
        BOOKED("Re-booked", "نوبت جدید رزرو شد"),
        DISMISSED("Dismissed", "صرف‌نظر شد")
    }

    enum class FollowUpChannel(val displayNameEn: String, val displayNameFa: String) {
        PHONE("Phone Call", "تماس تلفنی"),
        WHATSAPP("WhatsApp", "واتساپ"),
        SMS("SMS Message", "پیامک"),
        IN_PERSON("In Person", "حضوری")
    }
}
