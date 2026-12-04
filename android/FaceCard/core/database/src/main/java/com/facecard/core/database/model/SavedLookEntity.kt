package com.facecard.core.database.model

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "saved_looks",
    indices = [
        Index(value = ["customer_id"]),
        Index(value = ["outfit_id"]),
        Index(value = ["saved_timestamp"])
    ]
)
data class SavedLookEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "customer_id") val customerId: String,
    @ColumnInfo(name = "customer_name") val customerName: String,
    @ColumnInfo(name = "outfit_id") val outfitId: String,
    @ColumnInfo(name = "outfit_title") val outfitTitle: String,
    @ColumnInfo(name = "original_photo_uri") val originalPhotoUri: String,
    @ColumnInfo(name = "processed_look_uri") val processedLookUri: String,
    @ColumnInfo(name = "is_real_ai_processed") val isRealAiProcessed: Boolean,
    @ColumnInfo(name = "processing_engine_note") val processingEngineNote: String,
    @ColumnInfo(name = "stylist_notes") val stylistNotes: String,
    @ColumnInfo(name = "saved_timestamp") val savedTimestamp: Long
)
