package com.antigravity.conveniwalk.data.dao

import androidx.room.*
import com.antigravity.conveniwalk.data.entity.WeightRecord
import kotlinx.coroutines.flow.Flow

@Dao
interface WeightRecordDao {
    @Query("SELECT * FROM weight_records ORDER BY date DESC LIMIT 1")
    fun getLatest(): Flow<WeightRecord?>

    @Query("SELECT * FROM weight_records ORDER BY date DESC LIMIT 30")
    fun getRecent30(): Flow<List<WeightRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(record: WeightRecord)
}
