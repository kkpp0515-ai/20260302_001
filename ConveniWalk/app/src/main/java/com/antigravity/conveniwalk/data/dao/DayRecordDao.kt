package com.antigravity.conveniwalk.data.dao

import androidx.room.*
import com.antigravity.conveniwalk.data.entity.DayRecord
import kotlinx.coroutines.flow.Flow

@Dao
interface DayRecordDao {
    @Query("SELECT * FROM day_records WHERE date = :date")
    fun getByDate(date: String): Flow<DayRecord?>

    @Query("SELECT * FROM day_records ORDER BY date DESC LIMIT 30")
    fun getRecent30(): Flow<List<DayRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(record: DayRecord)

    @Query("UPDATE day_records SET steps = :steps WHERE date = :date")
    suspend fun updateSteps(date: String, steps: Int)

    @Query("UPDATE day_records SET conveniVisited = :visited WHERE date = :date")
    suspend fun updateConveni(date: String, visited: Boolean)

    @Query("UPDATE day_records SET uberOrdered = :ordered WHERE date = :date")
    suspend fun updateUber(date: String, ordered: Boolean)
}
