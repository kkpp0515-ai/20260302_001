package com.antigravity.conveniwalk.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.antigravity.conveniwalk.data.entity.DayRecord
import com.antigravity.conveniwalk.data.entity.MealRecord
import com.antigravity.conveniwalk.data.entity.MealType
import com.antigravity.conveniwalk.data.entity.WeightRecord
import com.antigravity.conveniwalk.data.repository.AppRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class DashboardUiState(
    val today: DayRecord = DayRecord(date = ""),
    val meals: List<MealRecord> = emptyList(),
    val targetSteps: Int = 8000,
    val latestWeight: WeightRecord? = null,
    val targetWeight: Float? = null
) {
    val mealCount get() = meals.size
    val mealAchieved get() = mealCount >= 2
    val stepsAchieved get() = today.steps >= targetSteps
    val remainingSteps get() = (targetSteps - today.steps).coerceAtLeast(0)
    val remainingMeals get() = (2 - mealCount).coerceAtLeast(0)
    val conveniAvoided get() = !today.conveniVisited
    val uberAvoided get() = !today.uberOrdered
    val allClear get() = stepsAchieved && mealAchieved && conveniAvoided && uberAvoided
}

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val repo: AppRepository
) : ViewModel() {

    val uiState: StateFlow<DashboardUiState> = combine(
        repo.todayRecord(),
        repo.todayMeals(),
        repo.targetSteps,
        repo.latestWeight(),
        repo.targetWeight
    ) { day, meals, steps, weight, targetW ->
        DashboardUiState(
            today = day ?: DayRecord(date = ""),
            meals = meals,
            targetSteps = steps,
            latestWeight = weight,
            targetWeight = targetW
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), DashboardUiState())

    fun updateSteps(steps: Int) = viewModelScope.launch { repo.updateSteps(steps) }
    fun toggleConveni(visited: Boolean) = viewModelScope.launch { repo.toggleConveni(visited) }
    fun toggleUber(ordered: Boolean) = viewModelScope.launch { repo.toggleUber(ordered) }
    fun toggleMeal(type: MealType, recorded: Boolean) = viewModelScope.launch { repo.toggleMeal(type, recorded) }
}
