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
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.alianultra.app.model.PresetMode
import com.alianultra.app.model.SensitivityProfile
import com.alianultra.app.model.TouchZone
import com.alianultra.app.model.clampAxis
import com.alianultra.app.ui.theme.AlianMuted
import com.alianultra.app.ui.theme.AlianRed

@Composable
fun SensitivityScreen(
    profile: SensitivityProfile,
    onUpdate: ((SensitivityProfile) -> SensitivityProfile) -> Unit,
    onSaveAsNew: (String) -> Unit,
    onDuplicate: () -> Unit,
    onReset: () -> Unit,
    onDelete: () -> Unit,
    canDelete: Boolean
) {
    var xInput by remember(profile.id, profile.axisX) { mutableStateOf("%.2f".format(profile.axisX)) }
    var yInput by remember(profile.id, profile.axisY) { mutableStateOf("%.2f".format(profile.axisY)) }
    var newName by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }

        item {
            Text("Sistema de sensibilidad X / Y", style = MaterialTheme.typography.headlineSmall)
            Text("Perfil activo: ${profile.name}", style = MaterialTheme.typography.bodySmall)
        }

        item {
            AlianCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Sensibilidad global", fontWeight = FontWeight.SemiBold, color = Color.White)
                    Switch(
                        checked = profile.globalEnabled,
                        onCheckedChange = { enabled -> onUpdate { it.copy(globalEnabled = enabled) } },
                        colors = SwitchDefaults.colors(checkedTrackColor = AlianRed)
                    )
                }

                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    PresetMode.entries.forEach { mode ->
                        val active = profile.mode == mode
                        Button(
                            onClick = {
                                onUpdate {
                                    it.copy(
                                        mode = mode,
                                        axisX = if (mode == PresetMode.CUSTOM) it.axisX else mode.defaultX,
                                        axisY = if (mode == PresetMode.CUSTOM) it.axisY else mode.defaultY
                                    )
                                }
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (active) AlianRed else Color(0xFF18181D),
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(mode.label, fontSize = 11.sp, maxLines = 1)
                        }
                    }
                }
            }
        }

        item {
            AlianCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Eje X (Horizontal)", fontWeight = FontWeight.SemiBold, color = Color.White)
                    Text(
                        "%.2f".format(profile.axisX),
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
                Slider(
                    value = profile.axisX,
                    onValueChange = { v -> onUpdate { it.copy(axisX = clampAxis(v), mode = PresetMode.CUSTOM) } },
                    valueRange = 0.10f..4.00f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = AlianRed)
                )
                OutlinedTextField(
                    value = xInput,
                    onValueChange = { raw ->
                        xInput = raw
                        raw.toFloatOrNull()?.let { v ->
                            onUpdate { it.copy(axisX = clampAxis(v), mode = PresetMode.CUSTOM) }
                        }
                    },
                    label = { Text("Valor exacto Eje X (0.10 - 4.00)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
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
                    Text("Eje Y (Vertical)", fontWeight = FontWeight.SemiBold, color = Color.White)
                    Text(
                        "%.2f".format(profile.axisY),
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        color = AlianRed
                    )
                }
                Slider(
                    value = profile.axisY,
                    onValueChange = { v -> onUpdate { it.copy(axisY = clampAxis(v), mode = PresetMode.CUSTOM) } },
                    valueRange = 0.10f..4.00f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = AlianRed)
                )
                OutlinedTextField(
                    value = yInput,
                    onValueChange = { raw ->
                        yInput = raw
                        raw.toFloatOrNull()?.let { v ->
                            onUpdate { it.copy(axisY = clampAxis(v), mode = PresetMode.CUSTOM) }
                        }
                    },
                    label = { Text("Valor exacto Eje Y (0.10 - 4.00)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        item {
            AlianCard {
                Text("Zona táctil", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    TouchZone.entries.forEach { z ->
                        val active = profile.zone == z
                        Button(
                            onClick = { onUpdate { it.copy(zone = z) } },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (active) Color.White else Color(0xFF18181D),
                                contentColor = if (active) Color.Black else Color.White
                            ),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(z.label, fontSize = 12.sp)
                        }
                    }
                }
                Spacer(Modifier.height(14.dp))
                OutlinedTextField(
                    value = newName,
                    onValueChange = { newName = it },
                    label = { Text("Guardar copia como nuevo perfil") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(
                        onClick = {
                            onSaveAsNew(newName)
                            newName = ""
                        },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Guardar nuevo")
                    }
                    OutlinedButton(
                        onClick = onDuplicate,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Duplicar", color = Color.White)
                    }
                }
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(
                        onClick = onReset,
                        modifier = Modifier.weight(1f),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Restablecer", color = Color.White)
                    }
                    if (canDelete) {
                        OutlinedButton(
                            onClick = onDelete,
                            border = BorderStroke(1.dp, AlianRed.copy(alpha = 0.5f)),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("Eliminar", color = AlianRed)
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}
