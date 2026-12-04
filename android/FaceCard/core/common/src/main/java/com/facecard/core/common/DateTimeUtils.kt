package com.facecard.core.common

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object DateTimeUtils {
    private val timeFormat = SimpleDateFormat("HH:mm", Locale.getDefault())
    private val standardDateFormat = SimpleDateFormat("yyyy/MM/dd", Locale.getDefault())

    fun formatTime(timestamp: Long): String {
        return timeFormat.format(Date(timestamp))
    }

    fun formatDate(timestamp: Long): String {
        return standardDateFormat.format(Date(timestamp))
    }

    fun formatPriceTomans(price: Long): String {
        return "%,d تومان".format(price)
    }

    fun formatDaysAgo(days: Int, isPersian: Boolean = true): String {
        return if (isPersian) {
            when (days) {
                0 -> "امروز"
                1 -> "دیروز"
                else -> "$days روز پیش"
            }
        } else {
            when (days) {
                0 -> "Today"
                1 -> "Yesterday"
                else -> "$days days ago"
            }
        }
    }
}
