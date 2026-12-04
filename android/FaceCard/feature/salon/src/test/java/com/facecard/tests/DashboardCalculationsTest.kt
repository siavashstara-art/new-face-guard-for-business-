package com.facecard.tests

import com.facecard.core.model.Visit
import org.junit.Assert.*
import org.junit.Test

class DashboardCalculationsTest {

    @Test
    fun testRealRevenueSummation() {
        val visits = listOf(
            Visit(
                id = "v_1",
                customerId = "c_1",
                customerName = "مشتری ۱",
                visitTimestamp = 1700000000000L,
                serviceIds = listOf("s_1"),
                serviceNames = listOf("کوپ تخصصی"),
                totalAmountTomans = 450000L
            ),
            Visit(
                id = "v_2",
                customerId = "c_2",
                customerName = "مشتری ۲",
                visitTimestamp = 1700000500000L,
                serviceIds = listOf("s_2"),
                serviceNames = listOf("رنگ و لایت"),
                totalAmountTomans = 1200000L
            )
        )

        val totalRevenue = visits.sumOf { it.totalAmountTomans }
        assertEquals(1650000L, totalRevenue)

        val totalPoints = visits.sumOf { it.loyaltyPointsEarned }
        assertEquals(45 + 120, totalPoints)
    }
}
