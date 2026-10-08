package com.antigravity.conveniwalk.ui.screen

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.antigravity.conveniwalk.viewmodel.DashboardViewModel

@Composable
fun ConveniScreen(vm: DashboardViewModel = hiltViewModel()) {
    val state by vm.uiState.collectAsState()

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("負けパターン記録", fontSize = 22.sp, fontWeight = FontWeight.Bold)

        // コンビニトグル
        IncidentCard(
            title = "コンビニに寄った",
            icon = Icons.Default.Store,
            triggered = state.today.conveniVisited,
            successMsg = "今日は回避！",
            failMsg = "コンビニに寄ってしまった",
            onToggle = { vm.toggleConveni(!state.today.conveniVisited) }
        )

        // Uberトグル
        IncidentCard(
            title = "Uberを注文した",
            icon = Icons.Default.DeliveryDining,
            triggered = state.today.uberOrdered,
            successMsg = "今日は注文しなかった！",
            failMsg = "Uberを注文してしまった",
            onToggle = { vm.toggleUber(!state.today.uberOrdered) }
        )

        HorizontalDivider()

        Text("今日の総評", fontWeight = FontWeight.Medium, fontSize = 16.sp)

        val score = listOf(
            state.stepsAchieved,
            state.mealAchieved,
            state.conveniAvoided,
            state.uberAvoided
        ).count { it }

        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(
                containerColor = when {
                    score == 4 -> MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)
                    score >= 2 -> MaterialTheme.colorScheme.secondary.copy(alpha = 0.1f)
                    else -> MaterialTheme.colorScheme.error.copy(alpha = 0.1f)
                }
            )
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    "$score / 4 達成",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = when {
                        score == 4 -> MaterialTheme.colorScheme.primary
                        score >= 2 -> MaterialTheme.colorScheme.secondary
                        else -> MaterialTheme.colorScheme.error
                    }
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    when {
                        score == 4 -> "完璧！今日は完全に勝った"
                        score == 3 -> "惜しい！あと一歩"
                        score == 2 -> "半分は守れた"
                        score == 1 -> "今日は厳しかった"
                        else -> "今日は負けた日。明日また"
                    },
                    fontSize = 14.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                )
            }
        }

        // ミッション詳細リスト
        val items = listOf(
            Triple("歩数達成", Icons.Default.DirectionsWalk, state.stepsAchieved),
            Triple("食事2食", Icons.Default.Restaurant, state.mealAchieved),
            Triple("コンビニ回避", Icons.Default.Store, state.conveniAvoided),
            Triple("Uber回避", Icons.Default.DeliveryDining, state.uberAvoided)
        )
        items.forEach { (label, icon, ok) ->
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    if (ok) Icons.Default.CheckCircle else Icons.Default.Cancel,
                    contentDescription = null,
                    tint = if (ok) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(Modifier.width(8.dp))
                Icon(icon, contentDescription = null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                Spacer(Modifier.width(6.dp))
                Text(label, fontSize = 14.sp)
            }
        }
    }
}

@Composable
private fun IncidentCard(
    title: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    triggered: Boolean,
    successMsg: String,
    failMsg: String,
    onToggle: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        onClick = onToggle,
        colors = CardDefaults.cardColors(
            containerColor = if (triggered) MaterialTheme.colorScheme.error.copy(alpha = 0.15f)
                             else MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)
        )
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = if (triggered) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary)
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(title, fontWeight = FontWeight.Medium)
                Text(
                    if (triggered) failMsg else successMsg,
                    fontSize = 13.sp,
                    color = if (triggered) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary
                )
            }
            Switch(checked = triggered, onCheckedChange = { onToggle() })
        }
    }
}
