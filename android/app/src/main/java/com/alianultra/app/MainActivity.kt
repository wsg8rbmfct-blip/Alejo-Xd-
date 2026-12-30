package com.alianultra.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.Folder
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.sp
import com.alianultra.app.ui.MainViewModel
import com.alianultra.app.ui.screens.DashboardScreen
import com.alianultra.app.ui.screens.IntegrationScreen
import com.alianultra.app.ui.screens.OverlayScreen
import com.alianultra.app.ui.screens.ProfilesScreen
import com.alianultra.app.ui.screens.SensitivityScreen
import com.alianultra.app.ui.screens.SettingsScreen
import com.alianultra.app.ui.theme.AlianMuted
import com.alianultra.app.ui.theme.AlianRed
import com.alianultra.app.ui.theme.AlianThemeVariant
import com.alianultra.app.ui.theme.AlianUltraTheme
import rikka.shizuku.Shizuku

private enum class AppTab(val label: String, val icon: ImageVector) {
    DASHBOARD("Panel", Icons.Default.Dashboard),
    SENSITIVITY("X / Y", Icons.Default.Tune),
    OVERLAY("Overlay", Icons.Default.Layers),
    PROFILES("Perfiles", Icons.Default.Folder),
    INTEGRATION("Shizuku", Icons.Default.Security),
    SETTINGS("Ajustes", Icons.Default.Settings)
}

class MainActivity : ComponentActivity() {
    private val viewModel: MainViewModel by viewModels()

    private val binderReceivedListener = Shizuku.OnBinderReceivedListener {
        viewModel.refreshSystemStates()
    }
    private val binderDeadListener = Shizuku.OnBinderDeadListener {
        viewModel.refreshSystemStates()
    }
    private val permissionResultListener = Shizuku.OnRequestPermissionResultListener { _, _ ->
        viewModel.refreshSystemStates()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        Shizuku.addBinderReceivedListenerSticky(binderReceivedListener)
        Shizuku.addBinderDeadListener(binderDeadListener)
        Shizuku.addRequestPermissionResultListener(permissionResultListener)

        setContent {
            val config by viewModel.config.collectAsState()
            val variant = AlianThemeVariant.entries.firstOrNull { it.name == config.themeName }
                ?: AlianThemeVariant.OLED

            AlianUltraTheme(variant = variant) {
                AlianUltraAppRoot(
                    viewModel = viewModel,
                    onRequestOverlayPermission = ::requestOverlayPermission
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        viewModel.refreshSystemStates()
    }

    override fun onDestroy() {
        Shizuku.removeBinderReceivedListener(binderReceivedListener)
        Shizuku.removeBinderDeadListener(binderDeadListener)
        Shizuku.removeRequestPermissionResultListener(permissionResultListener)
        super.onDestroy()
    }

    private fun requestOverlayPermission() {
        val intent = Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:$packageName")
        )
        startActivity(intent)
    }
}

@Composable
private fun AlianUltraAppRoot(
    viewModel: MainViewModel,
    onRequestOverlayPermission: () -> Unit
) {
    val config by viewModel.config.collectAsState()
    val shizuku by viewModel.shizukuStatus.collectAsState()
    val adb by viewModel.adbStatus.collectAsState()
    val games by viewModel.games.collectAsState()
    val overlayGranted by viewModel.overlayGranted.collectAsState()
    val overlayActive by viewModel.overlayActive.collectAsState()
    val toast by viewModel.toast.collectAsState()

    var currentTab by remember { mutableStateOf(AppTab.DASHBOARD) }
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(toast) {
        if (toast != null) {
            snackbarHostState.showSnackbar(toast!!)
            viewModel.clearToast()
        }
    }

    val activeProfile = config.profiles.firstOrNull { it.id == config.activeProfileId }
        ?: config.profiles.first()

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            NavigationBar(containerColor = Color(0xFF070709)) {
                AppTab.entries.forEach { tab ->
                    NavigationBarItem(
                        selected = currentTab == tab,
                        onClick = { currentTab = tab },
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label, fontSize = 10.sp, maxLines = 1) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = AlianRed,
                            selectedTextColor = AlianRed,
                            unselectedIconColor = AlianMuted,
                            unselectedTextColor = AlianMuted,
                            indicatorColor = AlianRed.copy(alpha = 0.14f)
                        )
                    )
                }
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            when (currentTab) {
                AppTab.DASHBOARD -> DashboardScreen(
                    activeProfile = activeProfile,
                    shizuku = shizuku,
                    adb = adb,
                    games = games,
                    selectedPackage = config.selectedPackage,
                    overlayActive = overlayActive,
                    onToggleOverlay = viewModel::toggleOverlay,
                    onOpenSettings = { currentTab = AppTab.SETTINGS },
                    onOpenSensitivity = { currentTab = AppTab.SENSITIVITY },
                    onSelectGame = viewModel::selectGamePackage,
                    onLaunchGame = { pkg ->
                        val ok = viewModel.appSelectorManager.launchPackage(pkg)
                        if (!ok) viewModel.notify("No se pudo abrir $pkg.")
                    },
                    onRefresh = viewModel::refreshSystemStates
                )

                AppTab.SENSITIVITY -> SensitivityScreen(
                    profile = activeProfile,
                    onUpdate = viewModel::updateActiveProfile,
                    onSaveAsNew = viewModel::createProfile,
                    onDuplicate = { viewModel.duplicateProfile(activeProfile.id) },
                    onReset = viewModel::resetActiveProfile,
                    onDelete = { viewModel.deleteProfile(activeProfile.id) },
                    canDelete = config.profiles.size > 1
                )

                AppTab.OVERLAY -> OverlayScreen(
                    overlayGranted = overlayGranted,
                    overlayActive = overlayActive,
                    overlayOpacity = config.overlayOpacity,
                    reticle = config.reticle,
                    onRequestPermission = onRequestOverlayPermission,
                    onToggleOverlay = viewModel::toggleOverlay,
                    onChangeOpacity = viewModel::updateOverlayOpacity,
                    onUpdateReticle = viewModel::updateReticle
                )

                AppTab.PROFILES -> ProfilesScreen(
                    profiles = config.profiles,
                    activeProfileId = config.activeProfileId,
                    onSelect = viewModel::selectProfile,
                    onDuplicate = viewModel::duplicateProfile,
                    onDelete = viewModel::deleteProfile,
                    onExportShareCode = viewModel::exportShareCode,
                    onImportShareCode = viewModel::importShareCode,
                    onExportJson = viewModel::exportJson,
                    onNotify = viewModel::notify
                )

                AppTab.INTEGRATION -> IntegrationScreen(
                    shizuku = shizuku,
                    adb = adb,
                    onRefresh = viewModel::refreshSystemStates,
                    onOpenShizuku = {
                        if (!viewModel.shizukuManager.openShizuku()) {
                            viewModel.notify("Shizuku no está instalado en este dispositivo.")
                        }
                    },
                    onRequestShizukuPermission = {
                        if (!viewModel.shizukuManager.requestPermission()) {
                            viewModel.notify("Inicia primero el servicio de Shizuku.")
                        }
                    },
                    onOpenDeveloperSettings = {
                        if (!viewModel.adbManager.openDeveloperOptions()) {
                            viewModel.notify("No se pudo abrir Opciones de desarrollador.")
                        }
                    },
                    onNotify = viewModel::notify
                )

                AppTab.SETTINGS -> SettingsScreen(
                    currentTheme = config.themeName,
                    onSelectTheme = viewModel::updateTheme,
                    onResetAll = viewModel::resetAll
                )
            }
        }
    }
}
