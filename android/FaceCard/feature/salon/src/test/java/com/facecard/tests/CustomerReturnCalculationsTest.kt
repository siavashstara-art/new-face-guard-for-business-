package com.facecard.tests

import com.facecard.core.model.Customer
import org.junit.Assert.*
import org.junit.Test

class CustomerReturnCalculationsTest {

    @Test
    fun testReturnOverdueCalculation() {
        val now = 1700000000000L
        val twentyFiveDaysAgo = now - (25L * 24 * 60 * 60 * 1000)

        val customer = Customer(
            id = "c_test",
            fullName = "علی کریمی",
            phoneNumber = "09121111111",
            expectedReturnIntervalDays = 21,
            lastVisitTimestamp = twentyFiveDaysAgo
        )

        val daysSinceLast = customer.getDaysSinceLastVisit(now)
        assertNotNull(daysSinceLast)
        assertEquals(25, daysSinceLast)
        assertTrue("Customer with 25 days gap should be overdue for 21-day cycle", customer.isOverdueForReturn(now))
    }

    @Test
    fun testCustomerNotOverdueWithinCycle() {
        val now = 1700000000000L
        val tenDaysAgo = now - (10L * 24 * 60 * 60 * 1000)

        val customer = Customer(
            id = "c_test_2",
            fullName = "مریم حسینی",
            phoneNumber = "09122222222",
            expectedReturnIntervalDays = 21,
            lastVisitTimestamp = tenDaysAgo
        )

        assertFalse("Customer with 10 days gap should NOT be overdue for 21-day cycle", customer.isOverdueForReturn(now))
    }
}
