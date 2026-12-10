package com.aether.shell.ui.lockscreen

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aether.shell.state.ClockFontFamily
import com.aether.shell.state.ClockMaterial
import com.aether.shell.state.DepthPlacement
import com.aether.shell.state.WallpaperPalette

@Composable
fun DepthClockLayer(
    timeText: String,
    dateText: String,
    material: ClockMaterial,
    fontChoice: ClockFontFamily,
    stretchY: Float,
    placement: DepthPlacement,
    autoOcclusionGuard: Boolean,
    hasForegroundMask: Boolean,
    palette: WallpaperPalette,
    tiltX: Float,
    tiltY: Float,
    modifier: Modifier = Modifier
) {
    // Smart Occlusion Guard: clamp excessive height when placed behind foreground mask
    val guardedStretchY = remember(stretchY, placement, autoOcclusionGuard, hasForegroundMask) {
        if (autoOcclusionGuard && hasForegroundMask && placement == DepthPlacement.BEHIND_SUBJECT) {
            stretchY.coerceAtMost(1.22f)
        } else {
            stretchY
        }
    }

    val smoothStretch by animateFloatAsState(
        targetValue = guardedStretchY,
        animationSpec = spring(
            dampingRatio = 0.72f,
            stiffness = Spring.StiffnessMediumLow
        ),
        label = "clockStretchY"
    )

    val occlusionLiftY by animateFloatAsState(
        targetValue = if (autoOcclusionGuard && hasForegroundMask && placement == DepthPlacement.BEHIND_SUBJECT) -18f else 0f,
        animationSpec = spring(dampingRatio = 0.8f, stiffness = Spring.StiffnessLow),
        label = "occlusionLiftY"
    )

    val accentColor = remember(palette.accentHex) { Color(palette.accentHex.toInt()) }
    val clockTint = remember(palette.clockTintHex) { Color(palette.clockTintHex.toInt()) }
    val secondaryColor = remember(palette.secondaryHex) { Color(palette.secondaryHex.toInt()) }

    val (fontFamily, fontWeight, letterSp, baseSp) = remember(fontChoice) {
        when (fontChoice) {
            ClockFontFamily.CONDENSED -> ClockTypographySpec(FontFamily.SansSerif, FontWeight.ExtraBold, (-2.5).sp, 102.sp)
            ClockFontFamily.ROUNDED -> ClockTypographySpec(FontFamily.SansSerif, FontWeight.Bold, (-1.0).sp, 92.sp)
            ClockFontFamily.NEO_GROTESK -> ClockTypographySpec(FontFamily.SansSerif, FontWeight.SemiBold, (-3.0).sp, 94.sp)
            ClockFontFamily.EDITORIAL_SERIF -> ClockTypographySpec(FontFamily.Serif, FontWeight.Normal, (-1.5).sp, 96.sp)
            ClockFontFamily.TECH_MODULAR -> ClockTypographySpec(FontFamily.Monospace, FontWeight.Bold, (-4.0).sp, 86.sp)
        }
    }

    // Two-pass GPU Brushes cached across recompositions (zero RenderEffect blur!)
    val (fillBrush, rimBrush, rimWidthPx) = remember(material, accentColor, clockTint, secondaryColor) {
        when (material) {
            ClockMaterial.LIQUID_GLASS -> Triple(
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.42f),
                        Color.White.copy(alpha = 0.16f),
                        accentColor.copy(alpha = 0.12f)
                    )
                ),
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.88f),
                        Color.White.copy(alpha = 0.28f),
                        Color.White.copy(alpha = 0.10f)
                    )
                ),
                2.8f
            )
            ClockMaterial.FROSTED_SATIN -> Triple(
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.86f),
                        Color(0xFFE2E8F0).copy(alpha = 0.70f)
                    )
                ),
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.95f),
                        Color.White.copy(alpha = 0.35f)
                    )
                ),
                1.8f
            )
            ClockMaterial.BRUSHED_CHROME -> Triple(
                Brush.linearGradient(
                    colors = listOf(
                        Color(0xFFFFFFFF),
                        Color(0xFF94A3B8),
                        Color(0xFFF8FAFC),
                        Color(0xFF64748B),
                        Color(0xFFE2E8F0)
                    )
                ),
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.96f),
                        Color.White.copy(alpha = 0.22f)
                    )
                ),
                2.4f
            )
            ClockMaterial.GHOST_RIM -> Triple(
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.05f),
                        Color.Transparent
                    )
                ),
                Brush.linearGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.92f),
                        accentColor.copy(alpha = 0.85f),
                        secondaryColor.copy(alpha = 0.75f)
                    )
                ),
                3.6f
            )
            ClockMaterial.ADAPTIVE_TINT -> Triple(
                Brush.verticalGradient(
                    colors = listOf(
                        clockTint.copy(alpha = 0.95f),
                        accentColor.copy(alpha = 0.84f),
                        secondaryColor.copy(alpha = 0.72f)
                    )
                ),
                Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = 0.75f),
                        accentColor.copy(alpha = 0.45f)
                    )
                ),
                1.6f
            )
        }
    }

    val fillStyle = remember(fontFamily, fontWeight, baseSp, letterSp, fillBrush) {
        TextStyle(
            fontFamily = fontFamily,
            fontWeight = fontWeight,
            fontSize = baseSp,
            letterSpacing = letterSp,
            brush = fillBrush,
            fontFeatureSettings = "tnum"
        )
    }
    val rimStyle = remember(fontFamily, fontWeight, baseSp, letterSp, rimBrush, rimWidthPx) {
        TextStyle(
            fontFamily = fontFamily,
            fontWeight = fontWeight,
            fontSize = baseSp,
            letterSpacing = letterSp,
            brush = rimBrush,
            drawStyle = Stroke(
                width = rimWidthPx,
                join = StrokeJoin.Round
            ),
            fontFeatureSettings = "tnum"
        )
    }

    Column(
        modifier = modifier
            .padding(horizontal = 16.dp)
            .graphicsLayer {
                translationX = tiltX * 14f
                translationY = tiltY * 10f + occlusionLiftY
            },
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = dateText,
            color = Color.White.copy(alpha = 0.84f),
            fontSize = 14.sp,
            fontWeight = FontWeight.Medium,
            letterSpacing = 0.6.sp
        )

        Spacer(modifier = Modifier.height(2.dp))

        Row(
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.graphicsLayer {
                scaleY = smoothStretch
                transformOrigin = TransformOrigin(0.5f, 0.15f)
            }
        ) {
            timeText.forEachIndexed { index, ch ->
                AnimatedContent(
                    targetState = ch,
                    transitionSpec = {
                        (slideInVertically(animationSpec = tween(260)) { it / 2 } + fadeIn(tween(220)))
                            .togetherWith(
                                slideOutVertically(animationSpec = tween(220)) { -it / 2 } + fadeOut(tween(180))
                            )
                    },
                    label = "clockDigit_$index"
                ) { digit ->
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = digit.toString(),
                            style = fillStyle
                        )
                        Text(
                            text = digit.toString(),
                            style = rimStyle
                        )
                    }
                }
            }
        }
    }
}

private data class ClockTypographySpec(
    val fontFamily: FontFamily,
    val fontWeight: FontWeight,
    val letterSpacing: androidx.compose.ui.unit.TextUnit,
    val fontSize: androidx.compose.ui.unit.TextUnit
)
