package com.alianultra.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.alianultra.app.model.SensitivityProfile
import com.alianultra.app.ui.theme.AlianMuted
import com.alianultra.app.ui.theme.AlianRed

@Composable
fun ProfilesScreen(
    profiles: List<SensitivityProfile>,
    activeProfileId: String,
    onSelect: (String) -> Unit,
    onDuplicate: (String) -> Unit,
    onDelete: (String) -> Unit,
    onExportShareCode: () -> String,
    onImportShareCode: (String) -> Unit,
    onExportJson: () -> String,
    onNotify: (String) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    var codeInput by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Text("Administrador de perfiles", style = MaterialTheme.typography.headlineSmall)
            Text("Guardados localmente con Jetpack DataStore.", style = MaterialTheme.typography.bodySmall)
        }

        item {
            AlianCard {
                OutlinedTextField(
                    value = codeInput,
                    onValueChange = { codeInput = it },
                    label = { Text("Importar código ALIAN-...") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            onImportShareCode(codeInput)
                            codeInput = ""
                        },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Importar")
                    }
                    OutlinedButton(
                        onClick = {
                            val code = onExportShareCode()
                            clipboard.setText(AnnotatedString(code))
                            onNotify("Código ALIAN copiado al portapapeles.")
                        },
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Copiar código", color = Color.White, fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = {
                            clipboard.setText(AnnotatedString(onExportJson()))
                            onNotify("JSON exportado al portapapeles.")
                        },
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("JSON", color = Color.White, fontSize = 12.sp)
                    }
                }
            }
        }

        items(profiles, key = { it.id }) { p ->
            val isActive = p.id == activeProfileId
            AlianCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (isActive) "${p.name} · Activo" else p.name,
                        fontWeight = FontWeight.SemiBold,
                        color = if (isActive) AlianRed else Color.White
                    )
                    Text(
                        text = "X ${"%.2f".format(p.axisX)} / Y ${"%.2f".format(p.axisY)}",
                        fontFamily = FontFamily.Monospace,
                        fontSize = 12.sp,
                        color = Color.White
                    )
                }
                Spacer(Modifier.height(4.dp))
                Text(p.description, style = MaterialTheme.typography.bodySmall)
                Spacer(Modifier.height(2.dp))
                Text("${p.targetPackage} · ${p.zone.label} · DPI ${p.dpiReference}", fontSize = 11.sp, color = AlianMuted)
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { onSelect(p.id) },
                        enabled = !isActive,
                        colors = ButtonDefaults.buttonColors(containerColor = AlianRed),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text(if (isActive) "En uso" else "Activar", fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = { onDuplicate(p.id) },
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Duplicar", fontSize = 12.sp, color = Color.White)
                    }
                    if (profiles.size > 1) {
                        OutlinedButton(
                            onClick = { onDelete(p.id) },
                            border = BorderStroke(1.dp, AlianRed.copy(alpha = 0.5f)),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("Eliminar", fontSize = 12.sp, color = AlianRed)
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}
