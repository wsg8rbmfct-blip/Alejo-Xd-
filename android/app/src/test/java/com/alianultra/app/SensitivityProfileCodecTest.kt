package com.alianultra.app

import com.alianultra.app.data.SensitivityProfileCodec
import com.alianultra.app.model.PresetMode
import com.alianultra.app.model.SensitivityProfile
import com.alianultra.app.model.TouchZone
import com.alianultra.app.model.clampAxis
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class SensitivityProfileCodecTest {

    @Test
    fun clampAxis_restrictsOutOfRangeValues() {
        assertEquals(0.10f, clampAxis(-5.0f), 0.001f)
        assertEquals(4.00f, clampAxis(9.5f), 0.001f)
        assertEquals(1.35f, clampAxis(1.354f), 0.001f)
    }

    @Test
    fun shareCode_roundTripPreservesValues() {
        val original = SensitivityProfile(
            id = "test-1",
            name = "Perfil Prueba",
            description = "Demo",
            mode = PresetMode.SMOOTH,
            globalEnabled = true,
            axisX = 1.45f,
            axisY = 1.80f,
            zone = TouchZone.RIGHT,
            dpiReference = 480,
            targetPackage = "com.dts.freefiremax"
        )

        val code = SensitivityProfileCodec.encode(original)
        val decoded = SensitivityProfileCodec.decode(code) { "decoded-id" }

        assertNotNull(decoded)
        assertEquals("Perfil Prueba", decoded?.name)
        assertEquals(1.45f, decoded?.axisX ?: 0f, 0.001f)
        assertEquals(1.80f, decoded?.axisY ?: 0f, 0.001f)
        assertEquals(TouchZone.RIGHT, decoded?.zone)
        assertEquals(480, decoded?.dpiReference)
        assertEquals("com.dts.freefiremax", decoded?.targetPackage)
    }

    @Test
    fun shareCode_rejectsInvalidPrefix() {
        assertNull(SensitivityProfileCodec.decode("INVALID-123"))
    }
}
