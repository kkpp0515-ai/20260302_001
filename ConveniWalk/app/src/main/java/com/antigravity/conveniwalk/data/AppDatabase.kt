package com.antigravity.conveniwalk.data

import androidx.room.Database
import androidx.room.RoomDatabase
import com.antigravity.conveniwalk.data.dao.DayRecordDao
import com.antigravity.conveniwalk.data.dao.MealRecordDao
import com.antigravity.conveniwalk.data.dao.WeightRecordDao
import com.antigravity.conveniwalk.data.entity.DayRecord
import com.antigravity.conveniwalk.data.entity.MealRecord
import com.antigravity.conveniwalk.data.entity.WeightRecord

@Database(
    entities = [DayRecord::class, MealRecord::class, WeightRecord::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun dayRecordDao(): DayRecordDao
    abstract fun mealRecordDao(): MealRecordDao
    abstract fun weightRecordDao(): WeightRecordDao
}
