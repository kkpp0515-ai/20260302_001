package com.antigravity.conveniwalk.data.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class MealType { BREAKFAST, LUNCH, DINNER }

@Entity(tableName = "meal_records")
data class MealRecord(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val date: String,
    val mealType: MealType,
    val recordedAt: Long = System.currentTimeMillis()
)
