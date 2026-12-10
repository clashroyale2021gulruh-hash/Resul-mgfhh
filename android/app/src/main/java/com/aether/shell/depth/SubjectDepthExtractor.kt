package com.aether.shell.depth

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.RadialGradient
import android.graphics.Shader
import androidx.palette.graphics.Palette
import com.aether.shell.state.WallpaperPalette
import com.aether.shell.state.WallpaperPreset
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext

data class WallpaperLayers(
    val background: Bitmap,
    val blurredBackground: Bitmap?,
    val foregroundMask: Bitmap?,
    val palette: WallpaperPalette
)

object SubjectDepthExtractor {

    private val segmenter by lazy {
        val options = SubjectSegmenterOptions.Builder()
            .enableForegroundBitmap()
            .build()
        SubjectSegmentation.getClient(options)
    }

    suspend fun processCustomWallpaper(
        source: Bitmap,
        targetWidth: Int = 1080,
        targetHeight: Int = 2400
    ): WallpaperLayers = withContext(Dispatchers.Default) {
        val maxW = targetWidth.coerceIn(720, 1440)
        val maxH = targetHeight.coerceIn(1280, 2880)
        val scaledForSeg = scaleToBounds(source, maxW, maxH)
        val segInput = if (scaledForSeg.config == Bitmap.Config.ARGB_8888) {
            scaledForSeg
        } else {
            scaledForSeg.copy(Bitmap.Config.ARGB_8888, false)
        }

        // Foreground mask stays ARGB_8888 to preserve alpha silhouette
        val foreground = runCatching {
            val result = segmenter.process(InputImage.fromBitmap(segInput, 0)).await()
            result.foregroundBitmap
        }.getOrNull()

        val palette = extractPalette(segInput)
        val blurred = prebakeBlurredBackground(segInput)

        // Convert opaque backdrop to RGB_565 (50% less GPU texture & RAM vs ARGB_8888)
        val rgb565Bg = segInput.copy(Bitmap.Config.RGB_565, false) ?: segInput
        if (segInput !== source && segInput !== rgb565Bg) {
            segInput.recycle()
        }
        if (scaledForSeg !== source && scaledForSeg !== segInput && scaledForSeg !== rgb565Bg) {
            scaledForSeg.recycle()
        }

        WallpaperLayers(
            background = rgb565Bg,
            blurredBackground = blurred,
            foregroundMask = foreground,
            palette = palette
        )
    }

    suspend fun buildPresetWallpaper(preset: WallpaperPreset): WallpaperLayers =
        withContext(Dispatchers.Default) {
            val w = 720
            val h = 1440
            // Opaque backdrop in RGB_565; transparent foreground mask in ARGB_8888
            val bg = Bitmap.createBitmap(w, h, Bitmap.Config.RGB_565)
            val fg = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val bgCanvas = Canvas(bg)
            val fgCanvas = Canvas(fg)

            val (topColor, midColor, bottomColor, glowColor, fgDark, fgRim) = when (preset) {
                WallpaperPreset.OBSIDIAN_ARC -> PresetColors(
                    0xFF070A12.toInt(),
                    0xFF151E32.toInt(),
                    0xFF06080E.toInt(),
                    0x55F59E0B,
                    0xFF0E131E.toInt(),
                    0x55FBBF24
                )
                WallpaperPreset.SOLAR_SILHOUETTE -> PresetColors(
                    0xFF1A1025.toInt(),
                    0xFF42213D.toInt(),
                    0xFF0E0B14.toInt(),
                    0x66FB923C,
                    0xFF170E1A.toInt(),
                    0x66FDBA74
                )
                WallpaperPreset.AURORA_MIST -> PresetColors(
                    0xFF07161B.toInt(),
                    0xFF0F2D3A.toInt(),
                    0xFF050A0E.toInt(),
                    0x5538BDF8,
                    0xFF0A1B24.toInt(),
                    0x557DD3FC
                )
                WallpaperPreset.CARBON_MONOLITH -> PresetColors(
                    0xFF090B0F.toInt(),
                    0xFF1B1F27.toInt(),
                    0xFF050608.toInt(),
                    0x44E2E8F0,
                    0xFF10131A.toInt(),
                    0x44CBD5E1
                )
            }

            val skyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, 0f, w * 0.4f, h.toFloat(),
                    intArrayOf(topColor, midColor, bottomColor),
                    floatArrayOf(0f, 0.55f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
            bgCanvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), skyPaint)

            val radialGlow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = RadialGradient(
                    w * 0.5f,
                    h * 0.32f,
                    w * 0.72f,
                    intArrayOf(glowColor, Color.TRANSPARENT),
                    floatArrayOf(0f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
            bgCanvas.drawCircle(w * 0.5f, h * 0.32f, w * 0.72f, radialGlow)

            // Sculptural depth ridge silhouette so Depth BEHIND_SUBJECT/ABOVE_SUBJECT works immediately
            fgCanvas.drawColor(Color.TRANSPARENT, PorterDuff.Mode.CLEAR)
            val mountainPath = Path().apply {
                moveTo(0f, h.toFloat())
                lineTo(0f, h * 0.54f)
                cubicTo(w * 0.18f, h * 0.42f, w * 0.30f, h * 0.27f, w * 0.50f, h * 0.29f)
                cubicTo(w * 0.70f, h * 0.31f, w * 0.84f, h * 0.44f, w.toFloat(), h * 0.53f)
                lineTo(w.toFloat(), h.toFloat())
                close()
            }
            val ridgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, h * 0.28f, 0f, h.toFloat(),
                    intArrayOf(fgDark, Color.BLACK),
                    null,
                    Shader.TileMode.CLAMP
                )
            }
            val rimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 4f
                color = fgRim
            }
            bgCanvas.drawPath(mountainPath, ridgePaint)
            bgCanvas.drawPath(mountainPath, rimPaint)
            fgCanvas.drawPath(mountainPath, ridgePaint)
            fgCanvas.drawPath(mountainPath, rimPaint)

            WallpaperLayers(
                background = bg,
                blurredBackground = prebakeBlurredBackground(bg),
                foregroundMask = fg,
                palette = extractPalette(bg)
            )
        }

    fun extractPalette(bitmap: Bitmap): WallpaperPalette {
        val sample = Bitmap.createScaledBitmap(bitmap, 96, 192, true)
        val palette = Palette.from(sample).maximumColorCount(16).generate()
        sample.recycle()
        val accent = palette.getVibrantColor(
            palette.getLightVibrantColor(0xFFF59E0B.toInt())
        )
        val secondary = palette.getMutedColor(
            palette.getLightMutedColor(0xFF38BDF8.toInt())
        )
        val light = palette.getLightVibrantColor(0xFFFFFFFF.toInt())
        val specular = palette.getLightMutedColor(0xFFFEF3C7.toInt())

        return WallpaperPalette(
            accentHex = accent.toLong() and 0xFFFFFFFFL,
            clockTintHex = light.toLong() and 0xFFFFFFFFL,
            secondaryHex = secondary.toLong() and 0xFFFFFFFFL,
            specularHex = specular.toLong() and 0xFFFFFFFFL
        )
    }

    /**
     * Pre-bakes a tiny 1/8-resolution blurred RGB_565 copy (~75 KB) once per wallpaper change
     * so Launcher/Edit/Auth transitions fade alpha cleanly at 120 FPS with zero RenderEffect lag.
     */
    private fun prebakeBlurredBackground(source: Bitmap): Bitmap {
        val bw = 128
        val bh = (bw * source.height.toFloat() / source.width.coerceAtLeast(1)).toInt().coerceIn(128, 320)
        val scaled = Bitmap.createScaledBitmap(source, bw, bh, true)
        val work = if (scaled.config == Bitmap.Config.ARGB_8888) {
            scaled
        } else {
            val copy = scaled.copy(Bitmap.Config.ARGB_8888, true)
            scaled.recycle()
            copy
        }

        val pixels = IntArray(bw * bh)
        val temp = IntArray(bw * bh)
        work.getPixels(pixels, 0, bw, 0, 0, bw, bh)

        // Two-pass separable integer box blur (fast, zero runtime blur needed)
        val radius = 5
        val window = radius * 2 + 1
        repeat(2) {
            for (y in 0 until bh) {
                val rowOffset = y * bw
                var rSum = 0
                var gSum = 0
                var bSum = 0
                for (kx in -radius..radius) {
                    val px = pixels[rowOffset + kx.coerceIn(0, bw - 1)]
                    rSum += (px shr 16) and 0xFF
                    gSum += (px shr 8) and 0xFF
                    bSum += px and 0xFF
                }
                for (x in 0 until bw) {
                    temp[rowOffset + x] =
                        (0xFF shl 24) or ((rSum / window) shl 16) or ((gSum / window) shl 8) or (bSum / window)
                    val outIdx = rowOffset + (x - radius).coerceIn(0, bw - 1)
                    val inIdx = rowOffset + (x + radius + 1).coerceIn(0, bw - 1)
                    val outPx = pixels[outIdx]
                    val inPx = pixels[inIdx]
                    rSum += ((inPx shr 16) and 0xFF) - ((outPx shr 16) and 0xFF)
                    gSum += ((inPx shr 8) and 0xFF) - ((outPx shr 8) and 0xFF)
                    bSum += (inPx and 0xFF) - (outPx and 0xFF)
                }
            }
            for (x in 0 until bw) {
                var rSum = 0
                var gSum = 0
                var bSum = 0
                for (ky in -radius..radius) {
                    val px = temp[ky.coerceIn(0, bh - 1) * bw + x]
                    rSum += (px shr 16) and 0xFF
                    gSum += (px shr 8) and 0xFF
                    bSum += px and 0xFF
                }
                for (y in 0 until bh) {
                    pixels[y * bw + x] =
                        (0xFF shl 24) or ((rSum / window) shl 16) or ((gSum / window) shl 8) or (bSum / window)
                    val outPx = temp[(y - radius).coerceIn(0, bh - 1) * bw + x]
                    val inPx = temp[(y + radius + 1).coerceIn(0, bh - 1) * bw + x]
                    rSum += ((inPx shr 16) and 0xFF) - ((outPx shr 16) and 0xFF)
                    gSum += ((inPx shr 8) and 0xFF) - ((outPx shr 8) and 0xFF)
                    bSum += (inPx and 0xFF) - (outPx and 0xFF)
                }
            }
        }

        work.setPixels(pixels, 0, bw, 0, 0, bw, bh)
        val compact = work.copy(Bitmap.Config.RGB_565, false) ?: work
        if (compact !== work) work.recycle()
        return compact
    }

    private fun scaleToBounds(src: Bitmap, maxW: Int, maxH: Int): Bitmap {
        if (src.width <= maxW && src.height <= maxH) return src
        val ratio = minOf(
            maxW.toFloat() / src.width.coerceAtLeast(1),
            maxH.toFloat() / src.height.coerceAtLeast(1)
        )
        return Bitmap.createScaledBitmap(
            src,
            (src.width * ratio).toInt().coerceAtLeast(1),
            (src.height * ratio).toInt().coerceAtLeast(1),
            true
        )
    }

    private data class PresetColors(
        val top: Int,
        val mid: Int,
        val bottom: Int,
        val glow: Int,
        val fgDark: Int,
        val fgRim: Int
    )
}
