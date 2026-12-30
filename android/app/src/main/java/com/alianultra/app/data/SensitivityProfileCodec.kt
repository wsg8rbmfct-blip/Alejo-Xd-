package com.alianultra.app.data

import com.alianultra.app.model.PresetMode
import com.alianultra.app.model.SensitivityProfile
import com.alianultra.app.model.TouchZone
import com.alianultra.app.model.clampAxis
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.Base64

object SensitivityProfileCodec {
    private const val PREFIX = "ALIAN-"
    private val json = Json { ignoreUnknownKeys = true }

    @Serializable
    private data class SharePayload(
        val v: Int = 1,
        val n: String,
        val m: String = "custom",
        val g: Boolean = true,
        val x: Float = 1.0f,
        val y: Float = 1.0f,
        val z: String = "all",
        val d: Int = 411,
        val p: String = "com.dts.freefireth"
    )

    fun encode(profile: SensitivityProfile): String {
        val payload = SharePayload(
            n = profile.name,
            m = when (profile.mode) {
                PresetMode.NORMAL -> "normal"
                PresetMode.SMOOTH -> "iphone"
                PresetMode.CUSTOM -> "custom"
            },
            g = profile.globalEnabled,
            x = clampAxis(profile.axisX),
            y = clampAxis(profile.axisY),
            z = when (profile.zone) {
                TouchZone.LEFT -> "left"
                TouchZone.ALL -> "all"
                TouchZone.RIGHT -> "right"
            },
            d = profile.dpiReference.coerceIn(120, 1200),
            p = profile.targetPackage
        )
        val raw = json.encodeToString(payload).toByteArray(Charsets.UTF_8)
        val b64 = Base64.getUrlEncoder().withoutPadding().encodeToString(raw)
        return PREFIX + b64
    }

    fun decode(code: String, idProvider: () -> String = { "imported-${System.currentTimeMillis()}" }): SensitivityProfile? {
        return try {
            val trimmed = code.trim()
            if (!trimmed.startsWith(PREFIX)) return null
            val b64 = trimmed.removePrefix(PREFIX)
            val bytes = Base64.getUrlDecoder().decode(b64)
            val payload = json.decodeFromString<SharePayload>(String(bytes, Charsets.UTF_8))
            SensitivityProfile(
                id = idProvider(),
                name = payload.n.take(48).ifBlank { "Perfil importado" },
                description = "Importado mediante código ALIAN.",
                mode = when (payload.m) {
                    "normal" -> PresetMode.NORMAL
                    "iphone", "smooth" -> PresetMode.SMOOTH
                    else -> PresetMode.CUSTOM
                },
                globalEnabled = payload.g,
                axisX = clampAxis(payload.x),
                axisY = clampAxis(payload.y),
                zone = when (payload.z) {
                    "left" -> TouchZone.LEFT
                    "right" -> TouchZone.RIGHT
                    else -> TouchZone.ALL
                },
                dpiReference = payload.d.coerceIn(120, 1200),
                targetPackage = if (payload.p.contains(".")) payload.p else "com.dts.freefireth"
            )
        } catch (_: Throwable) {
            null
        }
    }
}
