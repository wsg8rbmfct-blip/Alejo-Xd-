package com.alianultra.app.ui.screens

import android.os.Build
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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.alianultra.app.BuildConfig
import com.alianultra.app.ui.theme.AlianMuted
import com.alianultra.app.ui.theme.AlianRed
import com.alianultra.app.ui.theme.AlianThemeVariant

@Composable
fun SettingsScreen(
    currentTheme: String,
    onSelectTheme: (String) -> Unit,
    onResetAll: () -> Unit
) {
    var confirmReset by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Text("Ajustes", style = MaterialTheme.typography.headlineSmall)
            Text("Tema oscuro, información del dispositivo y restablecimiento local.", style = MaterialTheme.typography.bodySmall)
        }

        item {
            AlianCard {
                Text("Tema oscuro", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    AlianThemeVariant.entries.forEach { variant ->
                        val active = currentTheme == variant.name
                        OutlinedButton(
                            onClick = { onSelectTheme(variant.name) },
                            modifier = Modifier.weight(1f),
                            border = BorderStroke(1.dp, if (active) AlianRed else MaterialTheme.colorScheme.outline),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(variant.label.substringBefore(" "), fontSize = 11.sp, color = Color.White)
                        }
                    }
                }
            }
        }

        item {
            AlianCard {
                Text("Información del dispositivo", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(8.dp))
                InfoRow("Aplicación", "ALIAN ULTRA")
                InfoRow("Versión", BuildConfig.VERSION_NAME)
                InfoRow("Fabricante", Build.MANUFACTURER)
                InfoRow("Modelo", Build.MODEL)
                InfoRow("Android", "${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})")
                InfoRow("Arquitectura", Build.SUPPORTED_ABIS.joinToString(", "))
            }
        }

        item {
            AlianCard {
                Text("Integridad", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(4.dp))
                Text(
                    "No incluye autoaim, macros de disparo ni modificaciones no autorizadas de Free Fire.",
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }

        item {
            AlianCard {
                Text("Restablecer configuración", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(8.dp))
                if (confirmReset) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                onResetAll()
                                confirmReset = false
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("Confirmar")
                        }
                        OutlinedButton(
                            onClick = { confirmReset = false },
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("Cancelar", color = Color.White)
                        }
                    }
                } else {
                    OutlinedButton(
                        onClick = { confirmReset = true },
                        modifier = Modifier.fillMaxWidth(),
                        border = BorderStroke(1.dp, AlianRed.copy(alpha = 0.55f)),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Restablecer todos los valores", color = AlianRed)
                    }
                }
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}

@Composable
private fun InfoRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, fontSize = 12.sp, color = AlianMuted)
        Text(value, fontSize = 12.sp, fontFamily = FontFamily.Monospace, color = Color.White)
    }
}
