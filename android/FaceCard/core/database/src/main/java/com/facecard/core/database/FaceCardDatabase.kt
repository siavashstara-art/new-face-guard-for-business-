package com.facecard.core.database

import androidx.room.Database
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.facecard.core.database.dao.*
import com.facecard.core.database.model.*

/**
 * Main Room Database for FaceCard.
 * Version 2 introduces the Customer Return System and Follow-Up engine.
 */
@Database(
    entities = [
        CustomerEntity::class,
        ServiceEntity::class,
        AppointmentEntity::class,
        VisitEntity::class,
        ReturnReminderEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class FaceCardDatabase : RoomDatabase() {
    abstract fun customerDao(): CustomerDao
    abstract fun serviceDao(): ServiceDao
    abstract fun appointmentDao(): AppointmentDao
    abstract fun visitDao(): VisitDao
    abstract fun returnReminderDao(): ReturnReminderDao

    companion object {
        const val DATABASE_NAME = "facecard_salon.db"

        /**
         * Migration from V1 (Initial basic schema) to V2 (Customer return system & loyalty tracking)
         * Guarantees zero data loss without destructive resets.
         */
        val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                // 1. Add follow_up_reminders table
                db.execSQL("""
                    CREATE TABLE IF NOT EXISTS `follow_up_reminders` (
                        `id` TEXT NOT NULL,
                        `customer_id` TEXT NOT NULL,
                        `customer_name` TEXT NOT NULL,
                        `customer_phone` TEXT NOT NULL,
                        `last_visit_timestamp` INTEGER NOT NULL,
                        `days_since_last_visit` INTEGER NOT NULL,
                        `expected_interval_days` INTEGER NOT NULL,
                        `status` TEXT NOT NULL,
                        `channel` TEXT NOT NULL,
                        `follow_up_notes` TEXT NOT NULL,
                        `contacted_timestamp` INTEGER,
                        `scheduled_next_appointment_id` TEXT,
                        PRIMARY KEY(`id`)
                    )
                """.trimIndent())

                // 2. Add indices for follow_up_reminders
                db.execSQL("CREATE INDEX IF NOT EXISTS `index_follow_up_reminders_customer_id` ON `follow_up_reminders` (`customer_id`)")
                db.execSQL("CREATE INDEX IF NOT EXISTS `index_follow_up_reminders_status` ON `follow_up_reminders` (`status`)")
                db.execSQL("CREATE INDEX IF NOT EXISTS `index_follow_up_reminders_days_since_last_visit` ON `follow_up_reminders` (`days_since_last_visit`)")

                // 3. Ensure customers table has loyalty and archive columns
                try {
                    db.execSQL("ALTER TABLE `customers` ADD COLUMN `is_archived` INTEGER NOT NULL DEFAULT 0")
                } catch (_: Exception) {}
                try {
                    db.execSQL("ALTER TABLE `customers` ADD COLUMN `loyalty_points` INTEGER NOT NULL DEFAULT 0")
                } catch (_: Exception) {}
                try {
                    db.execSQL("ALTER TABLE `customers` ADD COLUMN `loyalty_tier` TEXT NOT NULL DEFAULT 'BRONZE'")
                } catch (_: Exception) {}
            }
        }
    }
}
