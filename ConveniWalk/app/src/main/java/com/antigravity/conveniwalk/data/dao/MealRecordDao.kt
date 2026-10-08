package com.antigravity.conveniwalk.data.dao

import androidx.room.*
import com.antigravity.conveniwalk.data.entity.MealRecord
import com.antigravity.conveniwalk.data.entity.MealType
import kotlinx.coroutines.flow.Flow

@Dao
interface MealRecordDao {
    @Query("SELECT * FROM meal_records WHERE date = :date")
    fun getByDate(date: String): Flow<List<MealRecord>>

    @Query("SELECT EXISTS(SELECT 1 FROM meal_records WHERE date = :date AND mealType = :type)")
    fun exists(date: String, type: MealType): Flow<Boolean>

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insert(record: MealRecord)

    @Query("DELETE FROM meal_records WHERE date = :date AND mealType = :type")
    suspend fun delete(date: String, type: MealType)
}
