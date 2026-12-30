package com.alianultra.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val AlianBlack = Color(0xFF000000)
val AlianGraphite = Color(0xFF09090B)
val AlianCrimsonBg = Color(0xFF050203)
val AlianSurface = Color(0xFF0B0B0E)
val AlianSurfaceElevated = Color(0xFF131318)
val AlianBorder = Color(0xFF232329)
val AlianRed = Color(0xFFE11D2E)
val AlianRedLight = Color(0xFFF4283A)
val AlianText = Color(0xFFF4F4F5)
val AlianMuted = Color(0xFF9E9EA7)
val AlianOk = Color(0xFF34D399)
val AlianWarn = Color(0xFFFBBF24)

enum class AlianThemeVariant(val label: String, val bg: Color, val surface: Color, val border: Color) {
    OLED("Negro puro OLED", AlianBlack, AlianSurface, AlianBorder),
    GRAPHITE("Grafito oscuro", AlianGraphite, Color(0xFF121216), Color(0xFF2A2A32)),
    CRIMSON("Obsidiana roja", AlianCrimsonBg, Color(0xFF0F0709), Color(0xFF47161C))
}

private val AlianTypography = Typography(
    headlineSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 24.sp,
        letterSpacing = (-0.3).sp,
        color = AlianText
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        color = AlianText
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        color = AlianText
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        color = AlianMuted
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        color = AlianText
    )
)

@Composable
fun AlianUltraTheme(
    variant: AlianThemeVariant = AlianThemeVariant.OLED,
    content: @Composable () -> Unit
) {
    val colors = darkColorScheme(
        primary = AlianRed,
        onPrimary = Color.White,
        background = variant.bg,
        onBackground = AlianText,
        surface = variant.surface,
        onSurface = AlianText,
        surfaceVariant = AlianSurfaceElevated,
        onSurfaceVariant = AlianMuted,
        outline = variant.border,
        error = AlianRedLight
    )

    MaterialTheme(
        colorScheme = colors,
        typography = AlianTypography,
        content = content
    )
}
