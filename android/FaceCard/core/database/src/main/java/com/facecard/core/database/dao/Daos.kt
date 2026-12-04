package com.facecard.core.database.dao

import androidx.room.*
import com.facecard.core.database.model.*
import kotlinx.coroutines.flow.Flow

@Dao
interface CustomerDao {
    @Query("SELECT * FROM customers WHERE is_archived = 0 ORDER BY created_at_timestamp DESC")
    fun getAllActiveCustomers(): Flow<List<CustomerEntity>>

    @Query("SELECT * FROM customers WHERE id = :id LIMIT 1")
    suspend fun getCustomerById(id: String): CustomerEntity?

    @Query("SELECT * FROM customers WHERE is_archived = 0 AND (full_name LIKE '%' || :query || '%' OR phone_number LIKE '%' || :query || '%')")
    fun searchCustomers(query: String): Flow<List<CustomerEntity>>

    @Query("SELECT * FROM customers WHERE is_archived = 0 AND last_visit_timestamp IS NOT NULL AND (:currentTime - last_visit_timestamp) > (expected_return_interval_days * 86400000) ORDER BY last_visit_timestamp ASC")
    fun getOverdueCustomers(currentTime: Long): Flow<List<CustomerEntity>>

    @Query("SELECT COUNT(*) FROM customers WHERE is_archived = 0")
    fun getActiveCustomerCount(): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomer(customer: CustomerEntity)

    @Update
    suspend fun updateCustomer(customer: CustomerEntity)

    @Query("UPDATE customers SET is_archived = 1 WHERE id = :id")
    suspend fun archiveCustomer(id: String)

    @Query("DELETE FROM customers WHERE id = :id")
    suspend fun deleteCustomerPermanently(id: String)
}

@Dao
interface ServiceDao {
    @Query("SELECT * FROM services ORDER BY name ASC")
    fun getAllServices(): Flow<List<ServiceEntity>>

    @Query("SELECT * FROM services WHERE is_active = 1 ORDER BY name ASC")
    fun getActiveServices(): Flow<List<ServiceEntity>>

    @Query("SELECT * FROM services WHERE id = :id LIMIT 1")
    suspend fun getServiceById(id: String): ServiceEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertService(service: ServiceEntity)

    @Update
    suspend fun updateService(service: ServiceEntity)

    @Delete
    suspend fun deleteService(service: ServiceEntity)
}

@Dao
interface AppointmentDao {
    @Query("SELECT * FROM appointments ORDER BY start_time_timestamp ASC")
    fun getAllAppointments(): Flow<List<AppointmentEntity>>

    @Query("SELECT * FROM appointments WHERE start_time_timestamp BETWEEN :startOfDay AND :endOfDay ORDER BY start_time_timestamp ASC")
    fun getAppointmentsForDay(startOfDay: Long, endOfDay: Long): Flow<List<AppointmentEntity>>

    @Query("SELECT * FROM appointments WHERE start_time_timestamp >= :currentTime AND status != 'CANCELLED' ORDER BY start_time_timestamp ASC")
    fun getUpcomingAppointments(currentTime: Long): Flow<List<AppointmentEntity>>

    @Query("SELECT * FROM appointments WHERE id = :id LIMIT 1")
    suspend fun getAppointmentById(id: String): AppointmentEntity?

    @Query("SELECT * FROM appointments WHERE customer_id = :customerId ORDER BY start_time_timestamp DESC")
    fun getAppointmentsForCustomer(customerId: String): Flow<List<AppointmentEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAppointment(appointment: AppointmentEntity)

    @Update
    suspend fun updateAppointment(appointment: AppointmentEntity)

    @Query("UPDATE appointments SET status = :status WHERE id = :id")
    suspend fun updateStatus(id: String, status: String)

    @Query("UPDATE appointments SET start_time_timestamp = :newStart, estimated_duration_minutes = :duration WHERE id = :id")
    suspend fun reschedule(id: String, newStart: Long, duration: Int)

    @Delete
    suspend fun deleteAppointment(appointment: AppointmentEntity)
}

@Dao
interface VisitDao {
    @Query("SELECT * FROM visits ORDER BY visit_timestamp DESC")
    fun getAllVisits(): Flow<List<VisitEntity>>

    @Query("SELECT * FROM visits WHERE customer_id = :customerId ORDER BY visit_timestamp DESC")
    fun getVisitsForCustomer(customerId: String): Flow<List<VisitEntity>>

    @Query("SELECT * FROM visits WHERE visit_timestamp BETWEEN :startTime AND :endTime ORDER BY visit_timestamp DESC")
    fun getVisitsInDateRange(startTime: Long, endTime: Long): Flow<List<VisitEntity>>

    @Query("SELECT SUM(total_amount_tomans) FROM visits WHERE visit_timestamp BETWEEN :startTime AND :endTime")
    fun getRevenueInDateRange(startTime: Long, endTime: Long): Flow<Long?>

    @Query("SELECT COUNT(*) FROM visits")
    fun getTotalCompletedVisitsCount(): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVisit(visit: VisitEntity)
}

@Dao
interface ReturnReminderDao {
    @Query("SELECT * FROM follow_up_reminders ORDER BY days_since_last_visit DESC")
    fun getAllReminders(): Flow<List<ReturnReminderEntity>>

    @Query("SELECT * FROM follow_up_reminders WHERE status = 'PENDING' ORDER BY days_since_last_visit DESC")
    fun getPendingReminders(): Flow<List<ReturnReminderEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdate(reminder: ReturnReminderEntity)

    @Query("UPDATE follow_up_reminders SET status = :status, contacted_timestamp = :timestamp, follow_up_notes = :notes WHERE id = :id")
    suspend fun updateFollowUpStatus(id: String, status: String, timestamp: Long, notes: String)

    @Query("DELETE FROM follow_up_reminders WHERE id = :id")
    suspend fun deleteReminder(id: String)
}
