package com.facecard.tests

import com.facecard.core.model.Appointment
import org.junit.Assert.*
import org.junit.Test

class AppointmentLifecycleTest {

    @Test
    fun testAppointmentDurationAndEndTime() {
        val start = 1700000000000L
        val appt = Appointment(
            id = "a_1",
            customerId = "c_1",
            customerName = "رضا علوی",
            customerPhone = "09123333333",
            serviceIds = listOf("s_hair", "s_beard"),
            serviceNames = listOf("اصلاح مو", "اصلاح ریش"),
            startTimeTimestamp = start,
            estimatedDurationMinutes = 45,
            status = Appointment.AppointmentStatus.SCHEDULED
        )

        val expectedEnd = start + (45 * 60 * 1000L)
        assertEquals(expectedEnd, appt.endTimeTimestamp)
        assertEquals(Appointment.AppointmentStatus.SCHEDULED, appt.status)

        val confirmed = appt.copy(status = Appointment.AppointmentStatus.CONFIRMED)
        assertEquals(Appointment.AppointmentStatus.CONFIRMED, confirmed.status)

        val completed = confirmed.copy(status = Appointment.AppointmentStatus.COMPLETED)
        assertEquals(Appointment.AppointmentStatus.COMPLETED, completed.status)
    }
}
