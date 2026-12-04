package com.facecard.feature.dashboard

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.facecard.core.data.repository.AppointmentRepository
import com.facecard.core.data.repository.CustomerRepository
import com.facecard.core.data.repository.VisitRepository
import com.facecard.core.model.Appointment
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.util.Calendar
import javax.inject.Inject

data class DashboardMetrics(
    val totalActiveCustomers: Int = 0,
    val todayAppointmentsCount: Int = 0,
    val upcomingAppointmentsCount: Int = 0,
    val completedVisitsCount: Int = 0,
    val overdueReturnsCount: Int = 0,
    val todayRevenueTomans: Long = 0L,
    val weeklyRevenueTomans: Long = 0L,
    val monthlyRevenueTomans: Long = 0L,
    val todayAppointments: List<Appointment> = emptyList(),
    val isLoading: Boolean = false
)

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val customerRepository: CustomerRepository,
    private val appointmentRepository: AppointmentRepository,
    private val visitRepository: VisitRepository
) : ViewModel() {

    private val _metrics = MutableStateFlow(DashboardMetrics(isLoading = true))
    val metrics: StateFlow<DashboardMetrics> = _metrics.asStateFlow()

    init {
        loadMetrics()
    }

    private fun loadMetrics() {
        viewModelScope.launch {
            val now = System.currentTimeMillis()
            val cal = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, 0)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val startOfDay = cal.timeInMillis
            cal.add(Calendar.DAY_OF_YEAR, 1)
            val endOfDay = cal.timeInMillis

            cal.timeInMillis = startOfDay
            cal.add(Calendar.DAY_OF_YEAR, -7)
            val startOfWeek = cal.timeInMillis

            cal.timeInMillis = startOfDay
            cal.add(Calendar.MONTH, -1)
            val startOfMonth = cal.timeInMillis

            combine(
                customerRepository.getAllCustomers(),
                appointmentRepository.getTodayAppointments(startOfDay, endOfDay),
                appointmentRepository.getUpcomingAppointments(now),
                visitRepository.getAllVisits()
            ) { customers, todayAppts, upcomingAppts, visits ->
                val overdueCount = customers.count { it.isOverdueForReturn(now) }
                val todayRev = visits.filter { it.visitTimestamp in startOfDay..endOfDay }.sumOf { it.totalAmountTomans }
                val weekRev = visits.filter { it.visitTimestamp in startOfWeek..endOfDay }.sumOf { it.totalAmountTomans }
                val monthRev = visits.filter { it.visitTimestamp in startOfMonth..endOfDay }.sumOf { it.totalAmountTomans }

                DashboardMetrics(
                    totalActiveCustomers = customers.size,
                    todayAppointmentsCount = todayAppts.size,
                    upcomingAppointmentsCount = upcomingAppts.size,
                    completedVisitsCount = visits.size,
                    overdueReturnsCount = overdueCount,
                    todayRevenueTomans = todayRev,
                    weeklyRevenueTomans = weekRev,
                    monthlyRevenueTomans = monthRev,
                    todayAppointments = todayAppts,
                    isLoading = false
                )
            }.collect { calculatedMetrics ->
                _metrics.value = calculatedMetrics
            }
        }
    }
}
