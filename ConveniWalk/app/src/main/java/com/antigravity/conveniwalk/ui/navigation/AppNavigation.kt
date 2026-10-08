package com.antigravity.conveniwalk.ui.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.*
import com.antigravity.conveniwalk.ui.screen.*

sealed class Screen(val route: String, val label: String, val icon: ImageVector) {
    object Dashboard : Screen("dashboard", "今日", Icons.Default.Home)
    object Meals : Screen("meals", "食事", Icons.Default.Restaurant)
    object Weight : Screen("weight", "体重", Icons.Default.Monitor)
    object Conveni : Screen("conveni", "記録", Icons.Default.Store)
}

private val screens = listOf(Screen.Dashboard, Screen.Meals, Screen.Weight, Screen.Conveni)

@Composable
fun AppNavigation() {
    val navController = rememberNavController()

    Scaffold(
        bottomBar = {
            NavigationBar {
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val current = navBackStackEntry?.destination
                screens.forEach { screen ->
                    NavigationBarItem(
                        icon = { Icon(screen.icon, contentDescription = screen.label) },
                        label = { Text(screen.label) },
                        selected = current?.hierarchy?.any { it.route == screen.route } == true,
                        onClick = {
                            navController.navigate(screen.route) {
                                popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        }
    ) { padding ->
        NavHost(navController, startDestination = Screen.Dashboard.route, contentPadding = padding) {
            composable(Screen.Dashboard.route) { DashboardScreen() }
            composable(Screen.Meals.route) { MealScreen() }
            composable(Screen.Weight.route) { WeightScreen() }
            composable(Screen.Conveni.route) { ConveniScreen() }
        }
    }
}
