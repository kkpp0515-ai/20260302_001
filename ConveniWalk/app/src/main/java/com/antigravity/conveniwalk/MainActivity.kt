package com.antigravity.conveniwalk

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.antigravity.conveniwalk.notification.ReminderWorker
import com.antigravity.conveniwalk.ui.navigation.AppNavigation
import com.antigravity.conveniwalk.ui.theme.ConveniWalkTheme
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        ReminderWorker.schedule(this)
        setContent {
            ConveniWalkTheme {
                AppNavigation()
            }
        }
    }
}
