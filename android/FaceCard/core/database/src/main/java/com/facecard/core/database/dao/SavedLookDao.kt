package com.facecard.core.database.dao

import androidx.room.*
import com.facecard.core.database.model.SavedLookEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface SavedLookDao {
    @Query("SELECT * FROM saved_looks ORDER BY saved_timestamp DESC")
    fun getAllSavedLooks(): Flow<List<SavedLookEntity>>

    @Query("SELECT * FROM saved_looks WHERE customer_id = :customerId ORDER BY saved_timestamp DESC")
    fun getSavedLooksForCustomer(customerId: String): Flow<List<SavedLookEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSavedLook(look: SavedLookEntity)

    @Delete
    suspend fun deleteSavedLook(look: SavedLookEntity)

    @Query("DELETE FROM saved_looks WHERE id = :id")
    suspend fun deleteSavedLookById(id: String)
}
