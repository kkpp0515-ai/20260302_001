package com.antigravity.conveniwalk.ui.screen

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.antigravity.conveniwalk.data.entity.MealType
import com.antigravity.conveniwalk.viewmodel.DashboardViewModel

@Composable
fun DashboardScreen(vm: DashboardViewModel = hiltViewModel()) {
    val state by vm.uiState.collectAsState()
    var showStepsDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("今日のミッション", fontSize = 22.sp, fontWeight = FontWeight.Bold)

        // 総合ステータス
        if (state.allClear) {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary)) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    horizontalArrangement = Arrangement.Center
                ) {
                    Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = Color.Black)
                    Spacer(Modifier.width(8.dp))
                    Text("全ミッション達成！", fontWeight = FontWeight.Bold, color = Color.Black, fontSize = 18.sp)
                }
            }
        }

        // 歩数カード
        MissionCard(
            title = "歩数",
            icon = Icons.Default.DirectionsWalk,
            achieved = state.stepsAchieved,
            statusText = if (state.stepsAchieved) "${state.today.steps} 歩達成！"
                         else "${state.today.steps} 歩 / ${state.targetSteps} 歩（あと ${state.remainingSteps} 歩）",
            onClick = { showStepsDialog = true }
        )

        // 食事カード
        MissionCard(
            title = "食事記録",
            icon = Icons.Default.Restaurant,
            achieved = state.mealAchieved,
            statusText = if (state.mealAchieved) "${state.mealCount} 食記録済み"
                         else "${state.mealCount} / 2 食（あと ${state.remainingMeals} 食）"
        ) {}

        // 食事ボタン
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            MealType.entries.forEach { type ->
                val recorded = state.meals.any { it.mealType == type }
                val label = when (type) { MealType.BREAKFAST -> "朝"; MealType.LUNCH -> "昼"; MealType.DINNER -> "夜" }
                FilterChip(
                    selected = recorded,
                    onClick = { vm.toggleMeal(type, !recorded) },
                    label = { Text(label) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // コンビニカード
        MissionCard(
            title = "コンビニ回避",
            icon = Icons.Default.Store,
            achieved = state.conveniAvoided,
            statusText = if (state.conveniAvoided) "今日は回避！" else "今日は寄ってしまった",
            onClick = { vm.toggleConveni(!state.today.conveniVisited) }
        )

        // Uberカード
        MissionCard(
            title = "Uber回避",
            icon = Icons.Default.DeliveryDining,
            achieved = state.uberAvoided,
            statusText = if (state.uberAvoided) "今日は回避！" else "今日は注文してしまった",
            onClick = { vm.toggleUber(!state.today.uberOrdered) }
        )

        // 体重
        state.latestWeight?.let { w ->
            val diff = state.targetWeight?.let { w.weight - it }
            Card(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Monitor, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Column {
                        Text("体重: ${w.weight} kg", fontWeight = FontWeight.Medium)
                        diff?.let {
                            val sign = if (it > 0) "+" else ""
                            Text("目標まで $sign${"%.1f".format(it)} kg", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                        }
                    }
                }
            }
        }
    }

    if (showStepsDialog) {
        StepsInputDialog(
            current = state.today.steps,
            onConfirm = { steps -> vm.updateSteps(steps); showStepsDialog = false },
            onDismiss = { showStepsDialog = false }
        )
    }
}

@Composable
private fun MissionCard(
    title: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    achieved: Boolean,
    statusText: String,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = if (achieved) MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)
                             else MaterialTheme.colorScheme.surface
        ),
        onClick = onClick
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                icon, contentDescription = null,
                tint = if (achieved) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
            )
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(title, fontWeight = FontWeight.Medium)
                Text(statusText, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
            }
            if (achieved) Icon(Icons.Default.CheckCircle, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
        }
    }
}

@Composable
private fun StepsInputDialog(current: Int, onConfirm: (Int) -> Unit, onDismiss: () -> Unit) {
    var text by remember { mutableStateOf(if (current > 0) current.toString() else "") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("歩数を入力") },
        text = {
            OutlinedTextField(
                value = text,
                onValueChange = { text = it.filter { c -> c.isDigit() } },
                label = { Text("歩数") },
                suffix = { Text("歩") }
            )
        },
        confirmButton = {
            TextButton(onClick = { text.toIntOrNull()?.let(onConfirm) }) { Text("保存") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("キャンセル") }
        }
    )
}
