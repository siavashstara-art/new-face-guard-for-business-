package com.facecard.salon.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.navigation.compose.*

sealed class Screen(val route: String, val titleFa: String, val titleEn: String) {
    data object Dashboard : Screen("dashboard", "داشبورد", "Dashboard")
    data object Customers : Screen("customers", "مشتریان", "Customers")
    data object Appointments : Screen("appointments", "نوبت‌ها", "Appointments")
    data object Services : Screen("services", "خدمات", "Services")
    data object Returns : Screen("returns", "بازگشت", "Follow-ups")
}

@Composable
fun FaceCardAppNavHost() {
    val navController = rememberNavController()
    var currentRoute by remember { mutableStateOf(Screen.Dashboard.route) }

    Scaffold(
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Dashboard, contentDescription = null) },
                    label = { Text(Screen.Dashboard.titleFa) },
                    selected = currentRoute == Screen.Dashboard.route,
                    onClick = {
                        currentRoute = Screen.Dashboard.route
                        navController.navigate(Screen.Dashboard.route)
                    }
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.People, contentDescription = null) },
                    label = { Text(Screen.Customers.titleFa) },
                    selected = currentRoute == Screen.Customers.route,
                    onClick = {
                        currentRoute = Screen.Customers.route
                        navController.navigate(Screen.Customers.route)
                    }
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.CalendarToday, contentDescription = null) },
                    label = { Text(Screen.Appointments.titleFa) },
                    selected = currentRoute == Screen.Appointments.route,
                    onClick = {
                        currentRoute = Screen.Appointments.route
                        navController.navigate(Screen.Appointments.route)
                    }
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Spa, contentDescription = null) },
                    label = { Text(Screen.Services.titleFa) },
                    selected = currentRoute == Screen.Services.route,
                    onClick = {
                        currentRoute = Screen.Services.route
                        navController.navigate(Screen.Services.route)
                    }
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Replay, contentDescription = null) },
                    label = { Text(Screen.Returns.titleFa) },
                    selected = currentRoute == Screen.Returns.route,
                    onClick = {
                        currentRoute = Screen.Returns.route
                        navController.navigate(Screen.Returns.route)
                    }
                )
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = Screen.Dashboard.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(Screen.Dashboard.route) { /* DashboardScreen() */ }
            composable(Screen.Customers.route) { /* CustomerListScreen() */ }
            composable(Screen.Appointments.route) { /* AppointmentListScreen() */ }
            composable(Screen.Services.route) { /* ServiceListScreen() */ }
            composable(Screen.Returns.route) { /* CustomerReturnScreen() */ }
        }
    }
}
