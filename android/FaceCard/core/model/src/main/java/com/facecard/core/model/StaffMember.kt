package com.facecard.core.model

/**
 * Staff member model for the StaffManagement module.
 */
data class StaffMember(
    val id: String,
    val fullName: String,
    val phoneNumber: String,
    val jobTitle: String, // e.g. "Senior Stylist", "Color Master", "Barber"
    val specialty: String,
    val assignedServiceIds: List<String> = emptyList(),
    val workingDays: List<Int> = listOf(1, 2, 3, 4, 6, 7), // Days of week (Saturday=1 to Thursday=6, Friday=7)
    val startHour: String = "10:00",
    val endHour: String = "20:00",
    val isActive: Boolean = true,
    val avatarUrl: String = "",
    val branchId: String = "branch_main",
    val createdAtTimestamp: Long = System.currentTimeMillis()
)

/**
 * Branch architecture extension point for future multi-branch support.
 */
data class Branch(
    val id: String = "branch_main",
    val name: String = "شعبه مرکزی",
    val address: String = "تهران، خیابان ولیعصر، برج سپهر",
    val phoneNumber: String = "02188776655",
    val isMainBranch: Boolean = true
)
