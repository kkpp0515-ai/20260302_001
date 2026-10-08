package com.antigravity.conveniwalk.data.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "weight_records")
data class WeightRecord(
    @PrimaryKey val date: String,
    val weight: Float
)
