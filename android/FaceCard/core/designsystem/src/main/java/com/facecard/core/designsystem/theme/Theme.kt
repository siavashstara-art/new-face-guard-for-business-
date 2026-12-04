package com.facecard.core.designsystem.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection

val FaceCardPrimary = Color(0xFFF43F5E) // Rose-500
val FaceCardOnPrimary = Color(0xFFFFFFFF)
val FaceCardPrimaryContainer = Color(0xFF881337)
val FaceCardOnPrimaryContainer = Color(0xFFFFE4E6)

val FaceCardSecondary = Color(0xFF6366F1) // Indigo-500
val FaceCardBackgroundDark = Color(0xFF090D16)
val FaceCardSurfaceDark = Color(0xFF0F172A)
val FaceCardSurfaceVariantDark = Color(0xFF1E293B)
val FaceCardBorderDark = Color(0xFF334155)

private val DarkColorScheme = darkColorScheme(
    primary = FaceCardPrimary,
    onPrimary = FaceCardOnPrimary,
    primaryContainer = FaceCardPrimaryContainer,
    onPrimaryContainer = FaceCardOnPrimaryContainer,
    secondary = FaceCardSecondary,
    background = FaceCardBackgroundDark,
    surface = FaceCardSurfaceDark,
    surfaceVariant = FaceCardSurfaceVariantDark,
    outline = FaceCardBorderDark
)

@Composable
fun FaceCardTheme(
    darkTheme: Boolean = true,
    isRtl: Boolean = true,
    content: @Composable () -> Unit
) {
    val colorScheme = DarkColorScheme
    val layoutDirection = if (isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr

    CompositionLocalProvider(LocalLayoutDirection provides layoutDirection) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = Typography(),
            content = content
        )
    }
}
