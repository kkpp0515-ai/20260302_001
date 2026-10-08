package com.antigravity.conveniwalk.data.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "day_records")
data class DayRecord(
    @PrimaryKey val date: String,  // "2026-05-13"
    val steps: Int = 0,
    val conveniVisited: Boolean = false,
    val uberOrdered: Boolean = false
)
