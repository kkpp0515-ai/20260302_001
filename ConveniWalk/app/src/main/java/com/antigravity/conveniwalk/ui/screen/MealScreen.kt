package com.antigravity.conveniwalk.ui.screen

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.RadioButtonUnchecked
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.antigravity.conveniwalk.data.entity.MealType
import com.antigravity.conveniwalk.viewmodel.DashboardViewModel

@Composable
fun MealScreen(vm: DashboardViewModel = hiltViewModel()) {
    val state by vm.uiState.collectAsState()

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("今日の食事記録", fontSize = 22.sp, fontWeight = FontWeight.Bold)

        Text(
            when {
                state.mealAchieved -> "今日は ${state.mealCount} 食達成！"
                else -> "あと ${state.remainingMeals} 食で達成"
            },
            color = if (state.mealAchieved) MaterialTheme.colorScheme.primary
                    else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
        )

        Spacer(Modifier.height(8.dp))

        MealType.entries.forEach { type ->
            val recorded = state.meals.any { it.mealType == type }
            val (label, emoji, desc) = when (type) {
                MealType.BREAKFAST -> Triple("朝食", "🌅", "朝ごはん")
                MealType.LUNCH -> Triple("昼食", "☀️", "昼ごはん")
                MealType.DINNER -> Triple("夕食", "🌙", "夜ごはん")
            }
            Card(
                modifier = Modifier.fillMaxWidth(),
                onClick = { vm.toggleMeal(type, !recorded) },
                colors = CardDefaults.cardColors(
                    containerColor = if (recorded) MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)
                                     else MaterialTheme.colorScheme.surface
                )
            ) {
                Row(
                    modifier = Modifier.padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(emoji, fontSize = 28.sp)
                    Spacer(Modifier.width(16.dp))
                    Column(Modifier.weight(1f)) {
                        Text(label, fontWeight = FontWeight.Medium, fontSize = 16.sp)
                        Text(desc, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                    }
                    Icon(
                        if (recorded) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
                        contentDescription = null,
                        tint = if (recorded) MaterialTheme.colorScheme.primary
                               else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f)
                    )
                }
            }
        }

        if (state.mealAchieved) {
            Spacer(Modifier.height(8.dp))
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    "2食記録達成！夜の暴発リスクが下がります",
                    modifier = Modifier.padding(16.dp),
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}
