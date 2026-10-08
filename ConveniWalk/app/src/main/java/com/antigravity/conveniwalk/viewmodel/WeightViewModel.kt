package com.antigravity.conveniwalk.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.antigravity.conveniwalk.data.entity.WeightRecord
import com.antigravity.conveniwalk.data.repository.AppRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class WeightUiState(
    val records: List<WeightRecord> = emptyList(),
    val latest: WeightRecord? = null,
    val targetWeight: Float? = null
) {
    val diff get() = if (latest != null && targetWeight != null) latest.weight - targetWeight else null
}

@HiltViewModel
class WeightViewModel @Inject constructor(
    private val repo: AppRepository
) : ViewModel() {

    val uiState: StateFlow<WeightUiState> = combine(
        repo.recentWeights(),
        repo.latestWeight(),
        repo.targetWeight
    ) { records, latest, target ->
        WeightUiState(records = records, latest = latest, targetWeight = target)
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), WeightUiState())

    fun saveWeight(weight: Float) = viewModelScope.launch { repo.saveWeight(weight) }
    fun setTargetWeight(weight: Float) = viewModelScope.launch { repo.setTargetWeight(weight) }
}
