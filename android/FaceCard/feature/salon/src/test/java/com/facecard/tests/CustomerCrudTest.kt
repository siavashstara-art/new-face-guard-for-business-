package com.facecard.tests

import com.facecard.core.model.Customer
import com.facecard.core.model.LoyaltyTier
import org.junit.Assert.*
import org.junit.Test

class CustomerCrudTest {

    @Test
    fun testCustomerCreationAndDefaults() {
        val customer = Customer(
            id = "c_1",
            fullName = "سهراب مرادی",
            phoneNumber = "09120000001",
            isVip = true
        )

        assertEquals("c_1", customer.id)
        assertEquals("سهراب مرادی", customer.fullName)
        assertEquals("09120000001", customer.phoneNumber)
        assertTrue(customer.isVip)
        assertEquals(21, customer.expectedReturnIntervalDays)
        assertEquals(0, customer.totalVisitsCount)
        assertEquals(LoyaltyTier.BRONZE, customer.loyaltyTier)
        assertFalse(customer.isArchived)
    }

    @Test
    fun testCustomerArchivePreservesData() {
        val customer = Customer(
            id = "c_2",
            fullName = "نازنین بیاتی",
            phoneNumber = "09120000002",
            totalSpendTomans = 1500000L,
            totalVisitsCount = 3
        )
        val archived = customer.copy(isArchived = true)

        assertTrue(archived.isArchived)
        assertEquals(1500000L, archived.totalSpendTomans)
        assertEquals(3, archived.totalVisitsCount)
    }
}
