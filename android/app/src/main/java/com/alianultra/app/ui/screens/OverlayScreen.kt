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
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.alianultra.app.model.ReticleConfig
import com.alianultra.app.model.ReticleStyle
import com.alianultra.app.ui.theme.AlianOk
import com.alianultra.app.ui.theme.AlianRed
import com.alianultra.app.ui.theme.AlianWarn

@Composable
fun OverlayScreen(
    overlayGranted: Boolean,
    overlayActive: Boolean,
    overlayOpacity: Float,
    reticle: ReticleConfig,
    onRequestPermission: () -> Unit,
    onToggleOverlay: () -> Unit,
    onChangeOpacity: (Float) -> Unit,
    onUpdateReticle: ((ReticleConfig) -> ReticleConfig) -> Unit
) {
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Text("Menú flotante sobre otras apps", style = MaterialTheme.typography.headlineSmall)
            Text(
                "Usa WindowManager TYPE_APPLICATION_OVERLAY para mantenerse visible sobre Free Fire.",
                style = MaterialTheme.typography.bodySmall
            )
        }

        item {
            AlianCard {
                Text("Permiso de superposición", fontWeight = FontWeight.SemiBold, color = Color.White)
                Spacer(Modifier.height(4.dp))
                Text(
                    text = if (overlayGranted) "Concedido (SYSTEM_ALERT_WINDOW)" else "Pendiente de autorización del usuario",
                    color = if (overlayGranted) AlianOk else AlianWarn,
                    fontSize = 13.sp
                )
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (!overlayGranted) {
                        Button(
                            onClick = onRequestPermission,
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color.Black),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("Conceder permiso")
                        }
                    }
                    Button(
                        onClick = onToggleOverlay,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text(if (overlayActive) "Detener menú flotante" else "Iniciar menú flotante")
                    }
                }
            }
        }

        item {
            AlianCard {
                Text(
                    "Opacidad del menú flotante: ${(overlayOpacity * 100).toInt()}%",
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White
                )
                Slider(
                    value = overlayOpacity,
                    onValueChange = onChangeOpacity,
                    valueRange = 0.55f..1.0f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = AlianRed)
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
                    Text("Retícula visual central", fontWeight = FontWeight.SemiBold, color = Color.White)
                    Switch(
                        checked = reticle.enabled,
                        onCheckedChange = { enabled -> onUpdateReticle { it.copy(enabled = enabled) } },
                        colors = SwitchDefaults.colors(checkedTrackColor = AlianRed)
                    )
                }
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    ReticleStyle.entries.forEach { st ->
                        val active = reticle.style == st
                        OutlinedButton(
                            onClick = { onUpdateReticle { it.copy(style = st) } },
                            modifier = Modifier.weight(1f),
                            border = BorderStroke(1.dp, if (active) AlianRed else MaterialTheme.colorScheme.outline),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(st.label, fontSize = 11.sp, color = Color.White, maxLines = 1)
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
                Text("Tamaño: ${reticle.sizeDp} dp", color = Color.White, fontSize = 12.sp)
                Slider(
                    value = reticle.sizeDp.toFloat(),
                    onValueChange = { v -> onUpdateReticle { it.copy(sizeDp = v.toInt()) } },
                    valueRange = 8f..32f,
                    colors = SliderDefaults.colors(thumbColor = Color.White, activeTrackColor = AlianRed)
                )
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}
