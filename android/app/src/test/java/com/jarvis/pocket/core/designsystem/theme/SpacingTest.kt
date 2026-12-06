package com.jarvis.pocket.core.designsystem.theme

import org.junit.Assert.assertEquals
import org.junit.Test

class SpacingTest {

    private val spacing = Spacing()

    @Test
    fun `every step sits on the 4dp half grid`() {
        listOf(spacing.xs, spacing.sm, spacing.md, spacing.lg, spacing.xl, spacing.xxl).forEach { step ->
            assertEquals("$step", 0f, step.value % 4f, 0f)
        }
    }

    @Test
    fun `steps above xs sit on the 8dp grid`() {
        listOf(spacing.sm, spacing.md, spacing.lg, spacing.xl, spacing.xxl).forEach { step ->
            assertEquals("$step", 0f, step.value % 8f, 0f)
        }
    }
}
