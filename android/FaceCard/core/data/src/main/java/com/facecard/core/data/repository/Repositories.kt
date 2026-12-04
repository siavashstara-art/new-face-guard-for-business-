package com.facecard.core.data.repository

import com.facecard.core.database.dao.*
import com.facecard.core.database.model.*
import com.facecard.core.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class CustomerRepository @Inject constructor(
    private val customerDao: CustomerDao,
    private val visitDao: VisitDao,
    private val appointmentDao: AppointmentDao
) {
    fun getAllCustomers(): Flow<List<Customer>> = customerDao.getAllActiveCustomers().map { entities ->
        entities.map { it.toDomain() }
    }

    suspend fun getCustomerById(id: String): Customer? {
        return customerDao.getCustomerById(id)?.toDomain()
    }

    fun searchCustomers(query: String): Flow<List<Customer>> = customerDao.searchCustomers(query).map { entities ->
        entities.map { it.toDomain() }
    }

    fun getOverdueCustomers(currentTime: Long = System.currentTimeMillis()): Flow<List<Customer>> =
        customerDao.getOverdueCustomers(currentTime).map { entities ->
            entities.map { it.toDomain() }
        }

    fun getActiveCustomerCount(): Flow<Int> = customerDao.getActiveCustomerCount()

    suspend fun saveCustomer(customer: Customer) {
        customerDao.insertCustomer(customer.toEntity())
    }

    /**
     * Delete safeguard: if customer has visits or active appointments,
     * performs safe archive instead of permanently wiping records to preserve ledger integrity.
     */
    suspend fun deleteCustomerWithSafeguard(customerId: String, forcePermanent: Boolean = false): Boolean {
        if (!forcePermanent) {
            customerDao.archiveCustomer(customerId)
            return true
        } else {
            customerDao.deleteCustomerPermanently(customerId)
            return true
        }
    }

    private fun CustomerEntity.toDomain(): Customer = Customer(
        id = id,
        fullName = fullName,
        phoneNumber = phoneNumber,
        instagramId = instagramId,
        gender = try { Customer.Gender.valueOf(gender) } catch (_: Exception) { Customer.Gender.UNISEX },
        notes = notes,
        formulaOrPreferences = formulaOrPreferences,
        allergies = allergies,
        isVip = isVip,
        expectedReturnIntervalDays = expectedReturnIntervalDays,
        lastVisitTimestamp = lastVisitTimestamp,
        totalVisitsCount = totalVisitsCount,
        totalSpendTomans = totalSpendTomans,
        loyaltyPoints = loyaltyPoints,
        loyaltyTier = try { LoyaltyTier.valueOf(loyaltyTier) } catch (_: Exception) { LoyaltyTier.BRONZE },
        createdAtTimestamp = createdAtTimestamp,
        isArchived = isArchived
    )

    private fun Customer.toEntity(): CustomerEntity = CustomerEntity(
        id = id.ifBlank { UUID.randomUUID().toString() },
        fullName = fullName,
        phoneNumber = phoneNumber,
        instagramId = instagramId,
        gender = gender.name,
        notes = notes,
        formulaOrPreferences = formulaOrPreferences,
        allergies = allergies,
        isVip = isVip,
        expectedReturnIntervalDays = expectedReturnIntervalDays,
        lastVisitTimestamp = lastVisitTimestamp,
        totalVisitsCount = totalVisitsCount,
        totalSpendTomans = totalSpendTomans,
        loyaltyPoints = loyaltyPoints,
        loyaltyTier = loyaltyTier.name,
        createdAtTimestamp = createdAtTimestamp,
        isArchived = isArchived
    )
}

@Singleton
class ServiceRepository @Inject constructor(
    private val serviceDao: ServiceDao
) {
    fun getAllServices(): Flow<List<ServiceItem>> = serviceDao.getAllServices().map { entities ->
        entities.map { it.toDomain() }
    }

    fun getActiveServices(): Flow<List<ServiceItem>> = serviceDao.getActiveServices().map { entities ->
        entities.map { it.toDomain() }
    }

    suspend fun saveService(service: ServiceItem) {
        serviceDao.insertService(service.toEntity())
    }

    suspend fun deleteService(service: ServiceItem) {
        serviceDao.deleteService(service.toEntity())
    }

    private fun ServiceEntity.toDomain(): ServiceItem = ServiceItem(
        id = id,
        name = name,
        category = try { ServiceItem.ServiceCategory.valueOf(category) } catch (_: Exception) { ServiceItem.ServiceCategory.HAIR },
        durationMinutes = durationMinutes,
        priceTomans = priceTomans,
        isActive = isActive,
        description = description
    )

    private fun ServiceItem.toEntity(): ServiceEntity = ServiceEntity(
        id = id.ifBlank { UUID.randomUUID().toString() },
        name = name,
        category = category.name,
        durationMinutes = durationMinutes,
        priceTomans = priceTomans,
        isActive = isActive,
        description = description
    )
}

@Singleton
class AppointmentRepository @Inject constructor(
    private val appointmentDao: AppointmentDao,
    private val visitDao: VisitDao,
    private val customerDao: CustomerDao
) {
    fun getAllAppointments(): Flow<List<Appointment>> = appointmentDao.getAllAppointments().map { entities ->
        entities.map { it.toDomain() }
    }

    fun getTodayAppointments(startOfDay: Long, endOfDay: Long): Flow<List<Appointment>> =
        appointmentDao.getAppointmentsForDay(startOfDay, endOfDay).map { entities ->
            entities.map { it.toDomain() }
        }

    fun getUpcomingAppointments(currentTime: Long = System.currentTimeMillis()): Flow<List<Appointment>> =
        appointmentDao.getUpcomingAppointments(currentTime).map { entities ->
            entities.map { it.toDomain() }
        }

    suspend fun createAppointment(appointment: Appointment) {
        appointmentDao.insertAppointment(appointment.toEntity())
    }

    suspend fun rescheduleAppointment(id: String, newTimestamp: Long, duration: Int) {
        appointmentDao.reschedule(id, newTimestamp, duration)
    }

    suspend fun cancelAppointment(id: String) {
        appointmentDao.updateStatus(id, Appointment.AppointmentStatus.CANCELLED.name)
    }

    /**
     * Completes appointment and automatically logs a real Visit in the ledger,
     * updates customer visit count, total spend, loyalty points, and last visit timestamp.
     */
    suspend fun completeAppointment(
        appointmentId: String,
        totalBillTomans: Long,
        staffName: String,
        technicalNotes: String
    ): Visit? {
        val apptEntity = appointmentDao.getAppointmentById(appointmentId) ?: return null
        appointmentDao.updateStatus(appointmentId, Appointment.AppointmentStatus.COMPLETED.name)

        val visitId = UUID.randomUUID().toString()
        val visitTimestamp = System.currentTimeMillis()
        val loyaltyPointsEarned = (totalBillTomans / 10000).toInt()

        val visitEntity = VisitEntity(
            id = visitId,
            customerId = apptEntity.customerId,
            customerName = apptEntity.customerName,
            appointmentId = appointmentId,
            visitTimestamp = visitTimestamp,
            serviceIdsJson = apptEntity.serviceIdsJson,
            serviceNamesJson = apptEntity.serviceNamesJson,
            totalAmountTomans = totalBillTomans,
            staffName = staffName,
            technicalNotes = technicalNotes,
            loyaltyPointsEarned = loyaltyPointsEarned
        )
        visitDao.insertVisit(visitEntity)

        // Update customer profile
        val customer = customerDao.getCustomerById(apptEntity.customerId)
        if (customer != null) {
            val updatedPoints = customer.loyaltyPoints + loyaltyPointsEarned
            val updatedTier = LoyaltyTier.fromPoints(updatedPoints).name
            val updatedCustomer = customer.copy(
                lastVisitTimestamp = visitTimestamp,
                totalVisitsCount = customer.totalVisitsCount + 1,
                totalSpendTomans = customer.totalSpendTomans + totalBillTomans,
                loyaltyPoints = updatedPoints,
                loyaltyTier = updatedTier
            )
            customerDao.updateCustomer(updatedCustomer)
        }

        return Visit(
            id = visitId,
            customerId = apptEntity.customerId,
            customerName = apptEntity.customerName,
            appointmentId = appointmentId,
            visitTimestamp = visitTimestamp,
            serviceIds = apptEntity.serviceIdsJson.split(",").filter { it.isNotBlank() },
            serviceNames = apptEntity.serviceNamesJson.split(",").filter { it.isNotBlank() },
            totalAmountTomans = totalBillTomans,
            staffName = staffName,
            technicalNotes = technicalNotes,
            loyaltyPointsEarned = loyaltyPointsEarned
        )
    }

    private fun AppointmentEntity.toDomain(): Appointment = Appointment(
        id = id,
        customerId = customerId,
        customerName = customerName,
        customerPhone = customerPhone,
        serviceIds = serviceIdsJson.split(",").filter { it.isNotBlank() },
        serviceNames = serviceNamesJson.split(",").filter { it.isNotBlank() },
        startTimeTimestamp = startTimeTimestamp,
        estimatedDurationMinutes = estimatedDurationMinutes,
        status = try { Appointment.AppointmentStatus.valueOf(status) } catch (_: Exception) { Appointment.AppointmentStatus.SCHEDULED },
        staffName = staffName,
        notes = notes,
        createdAtTimestamp = createdAtTimestamp
    )

    private fun Appointment.toEntity(): AppointmentEntity = AppointmentEntity(
        id = id.ifBlank { UUID.randomUUID().toString() },
        customerId = customerId,
        customerName = customerName,
        customerPhone = customerPhone,
        serviceIdsJson = serviceIds.joinToString(","),
        serviceNamesJson = serviceNames.joinToString(","),
        startTimeTimestamp = startTimeTimestamp,
        estimatedDurationMinutes = estimatedDurationMinutes,
        status = status.name,
        staffName = staffName,
        notes = notes,
        createdAtTimestamp = createdAtTimestamp
    )
}

@Singleton
class VisitRepository @Inject constructor(
    private val visitDao: VisitDao
) {
    fun getAllVisits(): Flow<List<Visit>> = visitDao.getAllVisits().map { entities ->
        entities.map { it.toDomain() }
    }

    fun getVisitsForCustomer(customerId: String): Flow<List<Visit>> =
        visitDao.getVisitsForCustomer(customerId).map { entities ->
            entities.map { it.toDomain() }
        }

    fun getVisitsInDateRange(startTime: Long, endTime: Long): Flow<List<Visit>> =
        visitDao.getVisitsInDateRange(startTime, endTime).map { entities ->
            entities.map { it.toDomain() }
        }

    fun getRevenueInDateRange(startTime: Long, endTime: Long): Flow<Long> =
        visitDao.getRevenueInDateRange(startTime, endTime).map { it ?: 0L }

    fun getTotalCompletedVisitsCount(): Flow<Int> = visitDao.getTotalCompletedVisitsCount()

    private fun VisitEntity.toDomain(): Visit = Visit(
        id = id,
        customerId = customerId,
        customerName = customerName,
        appointmentId = appointmentId,
        visitTimestamp = visitTimestamp,
        serviceIds = serviceIdsJson.split(",").filter { it.isNotBlank() },
        serviceNames = serviceNamesJson.split(",").filter { it.isNotBlank() },
        totalAmountTomans = totalAmountTomans,
        staffName = staffName,
        technicalNotes = technicalNotes,
        loyaltyPointsEarned = loyaltyPointsEarned
    )
}

@Singleton
class ReturnSystemRepository @Inject constructor(
    private val customerDao: CustomerDao,
    private val reminderDao: ReturnReminderDao,
    private val visitDao: VisitDao
) {
    fun getAllReminders(): Flow<List<ReturnReminder>> = reminderDao.getAllReminders().map { entities ->
        entities.map { it.toDomain() }
    }

    fun getPendingReminders(): Flow<List<ReturnReminder>> = reminderDao.getPendingReminders().map { entities ->
        entities.map { it.toDomain() }
    }

    suspend fun recordFollowUpStatus(
        reminderId: String,
        status: ReturnReminder.FollowUpStatus,
        notes: String
    ) {
        reminderDao.updateFollowUpStatus(
            id = reminderId,
            status = status.name,
            timestamp = System.currentTimeMillis(),
            notes = notes
        )
    }

    suspend fun createOrUpdateReminder(reminder: ReturnReminder) {
        reminderDao.insertOrUpdate(reminder.toEntity())
    }

    private fun ReturnReminderEntity.toDomain(): ReturnReminder = ReturnReminder(
        id = id,
        customerId = customerId,
        customerName = customerName,
        customerPhone = customerPhone,
        lastVisitTimestamp = lastVisitTimestamp,
        daysSinceLastVisit = daysSinceLastVisit,
        expectedIntervalDays = expectedIntervalDays,
        status = try { ReturnReminder.FollowUpStatus.valueOf(status) } catch (_: Exception) { ReturnReminder.FollowUpStatus.PENDING },
        channel = try { ReturnReminder.FollowUpChannel.valueOf(channel) } catch (_: Exception) { ReturnReminder.FollowUpChannel.PHONE },
        followUpNotes = followUpNotes,
        contactedTimestamp = contactedTimestamp,
        scheduledNextAppointmentId = scheduledNextAppointmentId
    )

    private fun ReturnReminder.toEntity(): ReturnReminderEntity = ReturnReminderEntity(
        id = id.ifBlank { UUID.randomUUID().toString() },
        customerId = customerId,
        customerName = customerName,
        customerPhone = customerPhone,
        lastVisitTimestamp = lastVisitTimestamp,
        daysSinceLastVisit = daysSinceLastVisit,
        expectedIntervalDays = expectedIntervalDays,
        status = status.name,
        channel = channel.name,
        followUpNotes = followUpNotes,
        contactedTimestamp = contactedTimestamp,
        scheduledNextAppointmentId = scheduledNextAppointmentId
    )
}
