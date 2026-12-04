package com.facecard.core.database.model

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "customers",
    indices = [
        Index(value = ["phone_number"], unique = true),
        Index(value = ["last_visit_timestamp"]),
        Index(value = ["is_archived"])
    ]
)
data class CustomerEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "full_name") val fullName: String,
    @ColumnInfo(name = "phone_number") val phoneNumber: String,
    @ColumnInfo(name = "instagram_id") val instagramId: String?,
    @ColumnInfo(name = "gender") val gender: String,
    @ColumnInfo(name = "notes") val notes: String,
    @ColumnInfo(name = "formula_or_preferences") val formulaOrPreferences: String,
    @ColumnInfo(name = "allergies") val allergies: String,
    @ColumnInfo(name = "is_vip") val isVip: Boolean,
    @ColumnInfo(name = "expected_return_interval_days") val expectedReturnIntervalDays: Int,
    @ColumnInfo(name = "last_visit_timestamp") val lastVisitTimestamp: Long?,
    @ColumnInfo(name = "total_visits_count") val totalVisitsCount: Int,
    @ColumnInfo(name = "total_spend_tomans") val totalSpendTomans: Long,
    @ColumnInfo(name = "loyalty_points") val loyaltyPoints: Int,
    @ColumnInfo(name = "loyalty_tier") val loyaltyTier: String,
    @ColumnInfo(name = "created_at_timestamp") val createdAtTimestamp: Long,
    @ColumnInfo(name = "is_archived") val isArchived: Boolean = false
)

@Entity(
    tableName = "services",
    indices = [Index(value = ["category"]), Index(value = ["is_active"])]
)
data class ServiceEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "name") val name: String,
    @ColumnInfo(name = "category") val category: String,
    @ColumnInfo(name = "duration_minutes") val durationMinutes: Int,
    @ColumnInfo(name = "price_tomans") val priceTomans: Long,
    @ColumnInfo(name = "is_active") val isActive: Boolean,
    @ColumnInfo(name = "description") val description: String
)

@Entity(
    tableName = "appointments",
    indices = [
        Index(value = ["customer_id"]),
        Index(value = ["start_time_timestamp"]),
        Index(value = ["status"])
    ]
)
data class AppointmentEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "customer_id") val customerId: String,
    @ColumnInfo(name = "customer_name") val customerName: String,
    @ColumnInfo(name = "customer_phone") val customerPhone: String,
    @ColumnInfo(name = "service_ids_json") val serviceIdsJson: String,
    @ColumnInfo(name = "service_names_json") val serviceNamesJson: String,
    @ColumnInfo(name = "start_time_timestamp") val startTimeTimestamp: Long,
    @ColumnInfo(name = "estimated_duration_minutes") val estimatedDurationMinutes: Int,
    @ColumnInfo(name = "status") val status: String,
    @ColumnInfo(name = "staff_name") val staffName: String,
    @ColumnInfo(name = "notes") val notes: String,
    @ColumnInfo(name = "created_at_timestamp") val createdAtTimestamp: Long
)

@Entity(
    tableName = "visits",
    indices = [
        Index(value = ["customer_id"]),
        Index(value = ["visit_timestamp"]),
        Index(value = ["appointment_id"])
    ]
)
data class VisitEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "customer_id") val customerId: String,
    @ColumnInfo(name = "customer_name") val customerName: String,
    @ColumnInfo(name = "appointment_id") val appointmentId: String?,
    @ColumnInfo(name = "visit_timestamp") val visitTimestamp: Long,
    @ColumnInfo(name = "service_ids_json") val serviceIdsJson: String,
    @ColumnInfo(name = "service_names_json") val serviceNamesJson: String,
    @ColumnInfo(name = "total_amount_tomans") val totalAmountTomans: Long,
    @ColumnInfo(name = "staff_name") val staffName: String,
    @ColumnInfo(name = "technical_notes") val technicalNotes: String,
    @ColumnInfo(name = "loyalty_points_earned") val loyaltyPointsEarned: Int
)

@Entity(
    tableName = "follow_up_reminders",
    indices = [
        Index(value = ["customer_id"]),
        Index(value = ["status"]),
        Index(value = ["days_since_last_visit"])
    ]
)
data class ReturnReminderEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "customer_id") val customerId: String,
    @ColumnInfo(name = "customer_name") val customerName: String,
    @ColumnInfo(name = "customer_phone") val customerPhone: String,
    @ColumnInfo(name = "last_visit_timestamp") val lastVisitTimestamp: Long,
    @ColumnInfo(name = "days_since_last_visit") val daysSinceLastVisit: Int,
    @ColumnInfo(name = "expected_interval_days") val expectedIntervalDays: Int,
    @ColumnInfo(name = "status") val status: String,
    @ColumnInfo(name = "channel") val channel: String,
    @ColumnInfo(name = "follow_up_notes") val followUpNotes: String,
    @ColumnInfo(name = "contacted_timestamp") val contactedTimestamp: Long?,
    @ColumnInfo(name = "scheduled_next_appointment_id") val scheduledNextAppointmentId: String?
)
