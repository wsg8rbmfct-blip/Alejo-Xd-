package com.alianultra.app.model

import kotlinx.serialization.Serializable

@Serializable
enum class TouchZone(val label: String) {
    LEFT("Izquierda"),
    ALL("Todos"),
    RIGHT("Derecha")
}

@Serializable
enum class PresetMode(val label: String, val defaultX: Float, val defaultY: Float) {
    NORMAL("Normal", 1.00f, 1.00f),
    SMOOTH("Suave", 1.20f, 1.35f),
    CUSTOM("Personalizado", 1.45f, 1.65f)
}

@Serializable
enum class ReticleStyle(val label: String) {
    CROSS("Cruz"),
    DOT("Punto"),
    CIRCLE("Círculo"),
    T_SHAPE("Tipo T")
}

@Serializable
data class ReticleConfig(
    val enabled: Boolean = false,
    val style: ReticleStyle = ReticleStyle.CROSS,
    val colorHex: String = "#E11D2E",
    val sizeDp: Int = 18,
    val thicknessDp: Int = 2,
    val opacity: Float = 0.9f
)

@Serializable
data class SensitivityProfile(
    val id: String,
    val name: String,
    val description: String,
    val mode: PresetMode = PresetMode.NORMAL,
    val globalEnabled: Boolean = true,
    val axisX: Float = 1.00f,
    val axisY: Float = 1.00f,
    val zone: TouchZone = TouchZone.ALL,
    val dpiReference: Int = 411,
    val targetPackage: String = "com.dts.freefireth"
)

@Serializable
data class GamePackageItem(
    val packageName: String,
    val label: String,
    val publisher: String,
    val installed: Boolean
)

@Serializable
data class AppConfig(
    val themeName: String = "OLED",
    val activeProfileId: String = "profile-1",
    val selectedPackage: String = "com.dts.freefireth",
    val overlayOpacity: Float = 0.95f,
    val reticle: ReticleConfig = ReticleConfig(),
    val profiles: List<SensitivityProfile> = defaultProfiles()
)

fun defaultProfiles(): List<SensitivityProfile> = listOf(
    SensitivityProfile(
        id = "profile-1",
        name = "Perfil 1",
        description = "Configuración base equilibrada para sesiones estándar.",
        mode = PresetMode.NORMAL,
        axisX = 1.00f,
        axisY = 1.00f,
        zone = TouchZone.ALL,
        dpiReference = 411,
        targetPackage = "com.dts.freefireth"
    ),
    SensitivityProfile(
        id = "profile-2",
        name = "Perfil 2",
        description = "Respuesta ágil con mayor desplazamiento vertical en eje Y.",
        mode = PresetMode.SMOOTH,
        axisX = 1.30f,
        axisY = 1.55f,
        zone = TouchZone.RIGHT,
        dpiReference = 480,
        targetPackage = "com.dts.freefiremax"
    ),
    SensitivityProfile(
        id = "profile-custom",
        name = "Perfil personalizado",
        description = "Espacio editable para guardar tu calibración personal.",
        mode = PresetMode.CUSTOM,
        axisX = 1.15f,
        axisY = 1.25f,
        zone = TouchZone.ALL,
        dpiReference = 440,
        targetPackage = "com.dts.freefireth"
    )
)

data class ShizukuStatus(
    val installed: Boolean = false,
    val running: Boolean = false,
    val permissionGranted: Boolean = false
)

data class AdbStatus(
    val usbAdbEnabled: Boolean? = null,
    val wirelessAdbEnabled: Boolean? = null
)

fun clampAxis(value: Float): Float {
    val safe = if (value.isNaN()) 1.0f else value
    val clamped = safe.coerceIn(0.10f, 4.00f)
    return kotlin.math.round(clamped * 100f) / 100f
}
