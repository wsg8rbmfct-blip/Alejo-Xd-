package com.alianultra.app.ui.screens

import android.os.Build
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.alianultra.app.model.AdbStatus
import com.alianultra.app.model.GamePackageItem
import com.alianultra.app.model.SensitivityProfile
import com.alianultra.app.model.ShizukuStatus
import com.alianultra.app.ui.theme.AlianMuted
import com.alianultra.app.ui.theme.AlianOk
import com.alianultra.app.ui.theme.AlianRed
import com.alianultra.app.ui.theme.AlianWarn

@Composable
fun DashboardScreen(
    activeProfile: SensitivityProfile,
    shizuku: ShizukuStatus,
    adb: AdbStatus,
    games: List<GamePackageItem>,
    selectedPackage: String,
    overlayActive: Boolean,
    onToggleOverlay: () -> Unit,
    onOpenSettings: () -> Unit,
    onOpenSensitivity: () -> Unit,
    onSelectGame: (String) -> Unit,
    onLaunchGame: (String) -> Unit,
    onRefresh: () -> Unit
) {
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }

        item {
            AlianCard {
                Text(
                    "ALIAN ULTRA",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    "Panel nativo Android · Sensibilidad X/Y, Shizuku y menú flotante.",
                    style = MaterialTheme.typography.bodySmall
                )
                Spacer(Modifier.height(14.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onToggleOverlay,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text(if (overlayActive) "Detener overlay" else "Activar overlay")
                    }
                    OutlinedButton(
                        onClick = onOpenSettings,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Ajustes", color = Color.White)
                    }
                }
            }
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                StatusTile(
                    modifier = Modifier.weight(1f),
                    title = "Dispositivo",
                    value = "${Build.MANUFACTURER} ${Build.MODEL}",
                    subtitle = "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})",
                    accent = Color.White
                )
                StatusTile(
                    modifier = Modifier.weight(1f),
                    title = "Shizuku",
                    value = when {
                        shizuku.permissionGranted -> "Autorizado"
                        shizuku.running -> "Activo (sin permiso)"
                        shizuku.installed -> "Instalado (detenido)"
                        else -> "No instalado"
                    },
                    subtitle = if (shizuku.running) "Binder activo" else "Requiere iniciar",
                    accent = when {
                        shizuku.permissionGranted -> AlianOk
                        shizuku.running -> AlianWarn
                        else -> AlianMuted
                    }
                )
            }
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                StatusTile(
                    modifier = Modifier.weight(1f),
                    title = "Depuración inalámbrica",
                    value = when (adb.wirelessAdbEnabled) {
                        true -> "Habilitada"
                        false -> "Deshabilitada"
                        null -> "Sin lectura"
                    },
                    subtitle = "adb_wifi_enabled",
                    accent = if (adb.wirelessAdbEnabled == true) AlianOk else AlianMuted
                )
                StatusTile(
                    modifier = Modifier.weight(1f),
                    title = "Conexión ADB",
                    value = when (adb.usbAdbEnabled) {
                        true -> "ADB activo"
                        false -> "Inactivo"
                        null -> "Sin lectura"
                    },
                    subtitle = "ADB_ENABLED",
                    accent = if (adb.usbAdbEnabled == true) AlianOk else AlianMuted
                )
            }
        }

        item {
            AlianCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Perfil activo", style = MaterialTheme.typography.titleMedium)
                    Text(activeProfile.zone.label, style = MaterialTheme.typography.bodySmall)
                }
                Spacer(Modifier.height(4.dp))
                Text(activeProfile.name, color = Color.White, fontWeight = FontWeight.Medium)
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricBox(Modifier.weight(1f), "Eje X", "%.2f".format(activeProfile.axisX), Color.White)
                    MetricBox(Modifier.weight(1f), "Eje Y", "%.2f".format(activeProfile.axisY), AlianRed)
                }
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onOpenSensitivity,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color.Black),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Ajustar X / Y")
                    }
                    OutlinedButton(
                        onClick = onRefresh,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Actualizar", color = Color.White)
                    }
                }
            }
        }

        item {
            AlianCard {
                Text("Selector real de Free Fire y juegos", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(4.dp))
                Text(
                    "Detectado directamente mediante PackageManager del teléfono.",
                    style = MaterialTheme.typography.bodySmall
                )
                Spacer(Modifier.height(10.dp))
                games.forEach { game ->
                    val selected = game.packageName == selectedPackage
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (selected) "${game.label} · Seleccionado" else game.label,
                                fontWeight = FontWeight.SemiBold,
                                color = if (selected) AlianRed else Color.White,
                                fontSize = 14.sp
                            )
                            Text(
                                text = "${game.packageName} · ${if (game.installed) "Instalado" else "No instalado"}",
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp,
                                color = AlianMuted
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedButton(
                                onClick = { onSelectGame(game.packageName) },
                                border = BorderStroke(1.dp, if (selected) AlianRed else MaterialTheme.colorScheme.outline),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Text("Elegir", fontSize = 12.sp, color = Color.White)
                            }
                            if (game.installed) {
                                Button(
                                    onClick = { onLaunchGame(game.packageName) },
                                    colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("Abrir", fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}

@Composable
fun AlianCard(content: @Composable () -> Unit) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            content()
        }
    }
}

@Composable
private fun StatusTile(
    modifier: Modifier = Modifier,
    title: String,
    value: String,
    subtitle: String,
    accent: Color
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(title, fontSize = 11.sp, color = AlianMuted)
            Spacer(Modifier.height(6.dp))
            Text(value, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = accent, maxLines = 1)
            Spacer(Modifier.height(2.dp))
            Text(subtitle, fontSize = 11.sp, color = AlianMuted, maxLines = 1)
        }
    }
}

@Composable
private fun MetricBox(modifier: Modifier = Modifier, label: String, value: String, color: Color) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        color = Color.Black,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(label, fontSize = 11.sp, color = AlianMuted)
            Text(
                value,
                fontSize = 22.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
                color = color
            )
        }
    }
}
