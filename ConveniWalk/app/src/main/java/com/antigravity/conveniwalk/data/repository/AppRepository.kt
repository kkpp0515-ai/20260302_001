package com.antigravity.conveniwalk.data.repository

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import com.antigravity.conveniwalk.data.dao.DayRecordDao
import com.antigravity.conveniwalk.data.dao.MealRecordDao
import com.antigravity.conveniwalk.data.dao.WeightRecordDao
import com.antigravity.conveniwalk.data.entity.DayRecord
import com.antigravity.conveniwalk.data.entity.MealRecord
import com.antigravity.conveniwalk.data.entity.MealType
import com.antigravity.conveniwalk.data.entity.WeightRecord
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.time.LocalDate
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AppRepository @Inject constructor(
    private val dayDao: DayRecordDao,
    private val mealDao: MealRecordDao,
    private val weightDao: WeightRecordDao,
    private val dataStore: DataStore<Preferences>
) {
    companion object {
        val TARGET_STEPS = intPreferencesKey("target_steps")
        val TARGET_WEIGHT = floatPreferencesKey("target_weight")
    }

    val targetSteps: Flow<Int> = dataStore.data.map { it[TARGET_STEPS] ?: 8000 }
    val targetWeight: Flow<Float?> = dataStore.data.map { it[TARGET_WEIGHT] }

    suspend fun setTargetSteps(steps: Int) {
        dataStore.edit { it[TARGET_STEPS] = steps }
    }

    suspend fun setTargetWeight(weight: Float) {
        dataStore.edit { it[TARGET_WEIGHT] = weight }
    }

    private fun today() = LocalDate.now().toString()

    fun todayRecord(): Flow<DayRecord?> = dayDao.getByDate(today())
    fun todayMeals(): Flow<List<MealRecord>> = mealDao.getByDate(today())
    fun latestWeight(): Flow<WeightRecord?> = weightDao.getLatest()
    fun recentWeights(): Flow<List<WeightRecord>> = weightDao.getRecent30()
    fun recentDays(): Flow<List<DayRecord>> = dayDao.getRecent30()

    private suspend fun ensureTodayRecord() {
        val d = today()
        dayDao.upsert(DayRecord(date = d))
    }

    suspend fun updateSteps(steps: Int) {
        ensureTodayRecord()
        dayDao.updateSteps(today(), steps)
    }

    suspend fun toggleConveni(visited: Boolean) {
        ensureTodayRecord()
        dayDao.updateConveni(today(), visited)
    }

    suspend fun toggleUber(ordered: Boolean) {
        ensureTodayRecord()
        dayDao.updateUber(today(), ordered)
    }

    suspend fun toggleMeal(type: MealType, recorded: Boolean) {
        val d = today()
        if (recorded) {
            mealDao.insert(MealRecord(date = d, mealType = type))
        } else {
            mealDao.delete(d, type)
        }
    }

    suspend fun saveWeight(weight: Float) {
        weightDao.upsert(WeightRecord(date = today(), weight = weight))
    }
}
