package com.antigravity.conveniwalk.ui.screen

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.antigravity.conveniwalk.viewmodel.WeightViewModel
import com.patrykandpatrick.vico.compose.cartesian.*
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberBottomAxis
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberStartAxis
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineCartesianLayer
import com.patrykandpatrick.vico.core.cartesian.data.CartesianChartModelProducer
import com.patrykandpatrick.vico.core.cartesian.data.lineSeries
import kotlinx.coroutines.launch

@Composable
fun WeightScreen(vm: WeightViewModel = hiltViewModel()) {
    val state by vm.uiState.collectAsState()
    var weightInput by remember { mutableStateOf("") }
    var targetInput by remember { mutableStateOf("") }
    val modelProducer = remember { CartesianChartModelProducer() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(state.records) {
        if (state.records.isNotEmpty()) {
            val values = state.records.reversed().map { it.weight.toDouble() }
            scope.launch {
                modelProducer.runTransaction {
                    lineSeries { series(values) }
                }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("体重管理", fontSize = 22.sp, fontWeight = FontWeight.Bold)

        // 現在体重 + 目標差分
        state.latest?.let { w ->
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("現在: ${w.weight} kg", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    state.diff?.let { diff ->
                        val sign = if (diff > 0) "+" else ""
                        val color = if (diff <= 0) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error
                        Text(
                            "目標まで $sign${"%.1f".format(diff)} kg",
                            color = color,
                            fontWeight = FontWeight.Medium
                        )
                    }
                    state.targetWeight?.let {
                        Text("目標: $it kg", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                    }
                }
            }
        }

        // 体重入力
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = weightInput,
                onValueChange = { weightInput = it.filter { c -> c.isDigit() || c == '.' } },
                label = { Text("今日の体重") },
                suffix = { Text("kg") },
                modifier = Modifier.weight(1f)
            )
            Button(onClick = {
                weightInput.toFloatOrNull()?.let { vm.saveWeight(it); weightInput = "" }
            }) { Text("記録") }
        }

        // 目標体重入力
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = targetInput,
                onValueChange = { targetInput = it.filter { c -> c.isDigit() || c == '.' } },
                label = { Text("目標体重") },
                suffix = { Text("kg") },
                modifier = Modifier.weight(1f)
            )
            OutlinedButton(onClick = {
                targetInput.toFloatOrNull()?.let { vm.setTargetWeight(it); targetInput = "" }
            }) { Text("設定") }
        }

        // グラフ
        if (state.records.size >= 2) {
            Text("推移（直近${state.records.size}日）", fontWeight = FontWeight.Medium)
            CartesianChartHost(
                chart = rememberCartesianChart(
                    rememberLineCartesianLayer(),
                    startAxis = rememberStartAxis(),
                    bottomAxis = rememberBottomAxis()
                ),
                modelProducer = modelProducer,
                modifier = Modifier.fillMaxWidth().height(200.dp)
            )
        } else {
            Text(
                "2日以上記録するとグラフが表示されます",
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f),
                fontSize = 13.sp
            )
        }
    }
}
