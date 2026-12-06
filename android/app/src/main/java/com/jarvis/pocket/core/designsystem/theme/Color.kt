package com.jarvis.pocket.core.designsystem.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color

// Palette from the JARVIS Pocket reference board. Black, Graphite and Cyan use the hex labels printed on the board.
// Steel's label is unreadable in the image, so its value is sampled from the swatch; so are the green and red accents.
private val Black = Color(0xFF0B0F14)
private val Graphite = Color(0xFF1E2933)
private val Cyan = Color(0xFF00E5FF)
private val Steel = Color(0xFF5C748C)
private val OnlineGreen = Color(0xFF3DF764)
private val AlertRed = Color(0xFFF8677C)

val JarvisDarkColorScheme = darkColorScheme(
    primary = Cyan,
    onPrimary = Black,
    primaryContainer = Color(0xFF00424D),
    onPrimaryContainer = Color(0xFFA6F4FF),
    secondary = Color(0xFF8FB4D6),
    onSecondary = Black,
    secondaryContainer = Graphite,
    onSecondaryContainer = Color(0xFFC5D8EA),
    tertiary = OnlineGreen,
    onTertiary = Black,
    tertiaryContainer = Color(0xFF0F3D1E),
    onTertiaryContainer = Color(0xFFB7FFC9),
    error = AlertRed,
    onError = Black,
    errorContainer = Color(0xFF5C1420),
    onErrorContainer = Color(0xFFFFD9DE),
    background = Black,
    onBackground = Color(0xFFE6F1F7),
    surface = Black,
    onSurface = Color(0xFFE6F1F7),
    surfaceVariant = Graphite,
    onSurfaceVariant = Color(0xFF9FB3C4),
    outline = Steel,
    outlineVariant = Color(0xFF2B3A47),
    inverseSurface = Color(0xFFE6F1F7),
    inverseOnSurface = Black,
    inversePrimary = Color(0xFF006874),
    scrim = Color(0xFF000000),
    surfaceDim = Color(0xFF070B0F),
    surfaceBright = Color(0xFF26333F),
    surfaceContainerLowest = Color(0xFF070B0F),
    surfaceContainerLow = Color(0xFF0F161D),
    surfaceContainer = Color(0xFF141D25),
    surfaceContainerHigh = Graphite,
    surfaceContainerHighest = Color(0xFF26333F),
)
