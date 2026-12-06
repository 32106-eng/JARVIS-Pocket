package com.jarvis.pocket.core.designsystem.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import org.junit.Assert.assertTrue
import org.junit.Test

class JarvisColorContrastTest {

    private val scheme = JarvisDarkColorScheme

    private val surfaceLadder = listOf(
        scheme.surfaceContainerLowest,
        scheme.surface,
        scheme.surfaceContainerLow,
        scheme.surfaceContainer,
        scheme.surfaceContainerHigh,
        scheme.surfaceContainerHighest,
    )

    private fun contrast(first: Color, second: Color): Double {
        val a = first.luminance().toDouble()
        val b = second.luminance().toDouble()
        return (maxOf(a, b) + 0.05) / (minOf(a, b) + 0.05)
    }

    private fun assertContrast(minimum: Double, foreground: Color, background: Color, label: String) {
        val ratio = contrast(foreground, background)
        assertTrue("$label: contrast $ratio is below $minimum", ratio >= minimum)
    }

    @Test
    fun `body text meets AA on every surface`() {
        surfaceLadder.forEachIndexed { index, surface ->
            assertContrast(4.5, scheme.onSurface, surface, "onSurface on ladder step $index")
        }
    }

    @Test
    fun `secondary text meets AA on surface and graphite`() {
        assertContrast(4.5, scheme.onSurfaceVariant, scheme.surface, "onSurfaceVariant on surface")
        assertContrast(4.5, scheme.onSurfaceVariant, scheme.surfaceContainerHigh, "onSurfaceVariant on graphite")
    }

    @Test
    fun `filled controls keep readable content`() {
        assertContrast(4.5, scheme.onPrimary, scheme.primary, "onPrimary on primary")
        assertContrast(4.5, scheme.onPrimaryContainer, scheme.primaryContainer, "onPrimaryContainer on primaryContainer")
        assertContrast(4.5, scheme.onTertiary, scheme.tertiary, "onTertiary on tertiary")
        assertContrast(4.5, scheme.onError, scheme.error, "onError on error")
    }

    @Test
    fun `component boundaries meet 3 to 1 against the background`() {
        assertContrast(3.0, scheme.primary, scheme.background, "primary on background")
        assertContrast(3.0, scheme.outline, scheme.background, "outline on background")
        assertContrast(3.0, scheme.error, scheme.background, "error on background")
    }

    @Test
    fun `surface containers get lighter step by step`() {
        val luminances = surfaceLadder.map { it.luminance() }
        luminances.zipWithNext().forEachIndexed { index, (darker, lighter) ->
            assertTrue("ladder step $index is not lighter than the previous one", lighter > darker)
        }
    }
}
