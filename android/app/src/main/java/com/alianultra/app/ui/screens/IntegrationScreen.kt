package com.alianultra.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.alianultra.app.model.AdbStatus
import com.alianultra.app.model.ShizukuStatus
import com.alianultra.app.ui.theme.AlianMuted
import com.alianultra.app.ui.theme.AlianOk
import com.alianultra.app.ui.theme.AlianRed
import com.alianultra.app.ui.theme.AlianWarn

@Composable
fun IntegrationScreen(
    shizuku: ShizukuStatus,
    adb: AdbStatus,
    onRefresh: () -> Unit,
    onOpenShizuku: () -> Unit,
    onRequestShizukuPermission: () -> Unit,
    onOpenDeveloperSettings: () -> Unit,
    onNotify: (String) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    var pairIpPort by remember { mutableStateOf("192.168.1.10:37099") }
    var pairCode by remember { mutableStateOf("482913") }
    var connectPort by remember { mutableStateOf("41235") }

    val ipOnly = pairIpPort.substringBefore(":")
    val pairCmd = "adb pair $pairIpPort $pairCode"
    val connectCmd = "adb connect $ipOnly:$connectPort"

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Text("Shizuku y Depuración inalámbrica", style = MaterialTheme.typography.headlineSmall)
            Text("Comprobaciones reales sin simulación ni cambios protegidos sin permiso.", style = MaterialTheme.typography.bodySmall)
        }

        item {
            AlianCard {
                Text("Estado real de Shizuku", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(8.dp))
                CheckLine("Instalado", shizuku.installed)
                CheckLine("Servicio iniciado (pingBinder)", shizuku.running)
                CheckLine("Permiso concedido", shizuku.permissionGranted)
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onOpenShizuku,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Abrir Shizuku")
                    }
                    OutlinedButton(
                        onClick = onRequestShizukuPermission,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Pedir permiso", color = Color.White, fontSize = 12.sp)
                    }
                }
            }
        }

        item {
            AlianCard {
                Text("Depuración inalámbrica y ADB", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(8.dp))
                CheckNullableLine("Depuración inalámbrica", adb.wirelessAdbEnabled)
                CheckNullableLine("ADB habilitado", adb.usbAdbEnabled)
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onOpenDeveloperSettings,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color.Black),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Opciones de desarrollador", fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = onRefresh,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Refrescar", color = Color.White, fontSize = 12.sp)
                    }
                }
            }
        }

        item {
            AlianCard {
                Text("Generador de comandos ADB", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = pairIpPort,
                    onValueChange = { pairIpPort = it },
                    label = { Text("IP:Puerto de vinculación") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(6.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = pairCode,
                        onValueChange = { pairCode = it },
                        label = { Text("Código") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = connectPort,
                        onValueChange = { connectPort = it },
                        label = { Text("Puerto conexión") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(Modifier.height(10.dp))
                Text(pairCmd, fontFamily = FontFamily.Monospace, fontSize = 12.sp, color = Color.White)
                Text(connectCmd, fontFamily = FontFamily.Monospace, fontSize = 12.sp, color = AlianMuted)
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = {
                            clipboard.setText(AnnotatedString(pairCmd))
                            onNotify("Comando adb pair copiado.")
                        },
                        modifier = Modifier.weight(1f),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Copiar pair", color = Color.White, fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = {
                            clipboard.setText(AnnotatedString(connectCmd))
                            onNotify("Comando adb connect copiado.")
                        },
                        modifier = Modifier.weight(1f),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Copiar connect", color = Color.White, fontSize = 12.sp)
                    }
                }
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}

@Composable
private fun CheckLine(label: String, value: Boolean) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, fontSize = 13.sp, color = AlianMuted)
        Text(
            if (value) "Sí" else "No",
            fontSize = 13.sp,
            fontWeight = FontWeight.SemiBold,
            color = if (value) AlianOk else AlianWarn
        )
    }
}

@Composable
private fun CheckNullableLine(label: String, value: Boolean?) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, fontSize = 13.sp, color = AlianMuted)
        Text(
            when (value) {
                true -> "Habilitado"
                false -> "Deshabilitado"
                null -> "No accesible"
            },
            fontSize = 13.sp,
            fontWeight = FontWeight.SemiBold,
            color = when (value) {
                true -> AlianOk
                false -> AlianWarn
                null -> AlianMuted
            }
        )
    }
}
