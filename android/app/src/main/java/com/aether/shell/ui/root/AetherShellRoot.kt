package com.aether.shell.ui.root

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccessTime
import androidx.compose.material.icons.rounded.BatterySaver
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.NotificationsOff
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aether.shell.depth.WallpaperLayers
import com.aether.shell.security.PatternLockGrid
import com.aether.shell.security.PinUnlockPad
import com.aether.shell.sensor.TiltVector
import com.aether.shell.state.ClockFontFamily
import com.aether.shell.state.ClockMaterial
import com.aether.shell.state.DepthPlacement
import com.aether.shell.state.HubSection
import com.aether.shell.state.LockMethod
import com.aether.shell.state.LockscreenRuntimeState
import com.aether.shell.state.LockscreenStateMachine
import com.aether.shell.state.QuickActionId
import com.aether.shell.state.ShellSurface
import com.aether.shell.state.SystemReadinessStatus
import com.aether.shell.state.TimeOfDayMood
import com.aether.shell.state.WallpaperPreset
import com.aether.shell.ui.hub.ControlHubOverlay
import com.aether.shell.ui.hub.OnboardingOverlay
import com.aether.shell.ui.lockscreen.DepthClockLayer
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

@Composable
fun AetherShellRoot(
    runtime: LockscreenRuntimeState,
    layers: WallpaperLayers?,
    tilt: TiltVector,
    systemStatus: SystemReadinessStatus,
    stateMachine: LockscreenStateMachine,
    onPickWallpaper: () -> Unit,
    onToggleFlashlight: (Boolean) -> Unit,
    onLaunchBiometric: () -> Unit,
    onFixOverlay: () -> Unit,
    onFixNotifications: () -> Unit,
    onFixBattery: () -> Unit,
    onRequestHomeRole: () -> Unit,
    modifier: Modifier = Modifier
) {
    val haptic = LocalHapticFeedback.current
    val statusTop = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val navBottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()

    // Wake scale animation (1.06 -> 1.00)
    val wakeScale = remember { Animatable(1.06f) }
    LaunchedEffect(runtime.wakeTrigger) {
        wakeScale.snapTo(1.06f)
        wakeScale.animateTo(
            targetValue = 1.0f,
            animationSpec = spring(dampingRatio = 0.82f, stiffness = Spring.StiffnessLow)
        )
    }

    val isEdit = runtime.surface == ShellSurface.EDIT_MODE
    val isHome = runtime.surface == ShellSurface.HOME_PLACEHOLDER
    val activeTilt = if (runtime.config.powerSaveMode) TiltVector() else tilt
    val accentColor = Color(runtime.palette.accentHex.toInt())

    val stageScale by animateFloatAsState(
        targetValue = when {
            isEdit -> 0.88f
            isHome -> 1.06f
            else -> 1f - runtime.dragProgress * 0.04f
        },
        animationSpec = spring(dampingRatio = 0.80f, stiffness = Spring.StiffnessMediumLow),
        label = "stageScale"
    )

    val lockAlpha by animateFloatAsState(
        targetValue = when {
            isHome -> 0f
            runtime.showAuthChallenge -> 0.16f
            else -> (1f - runtime.dragProgress * 1.15f).coerceIn(0f, 1f)
        },
        animationSpec = tween(220),
        label = "lockAlpha"
    )

    val lockTranslateY by animateFloatAsState(
        targetValue = if (isHome) -120f else -runtime.dragProgress * 160f,
        animationSpec = spring(dampingRatio = 0.85f, stiffness = Spring.StiffnessMediumLow),
        label = "lockTranslateY"
    )

    // Current time + minute test bump
    val calendar = remember(runtime.minuteOffset) {
        Calendar.getInstance().apply {
            add(Calendar.MINUTE, runtime.minuteOffset)
        }
    }
    val timeText = remember(runtime.minuteOffset) {
        SimpleDateFormat("HH:mm", Locale.getDefault()).format(calendar.time)
    }
    val dateText = remember(runtime.minuteOffset) {
        SimpleDateFormat("EEEE, d MMMM", Locale("ru")).format(calendar.time)
            .replaceFirstChar { it.uppercase() }
    }

    val bgBitmap = remember(layers?.background) { layers?.background?.asImageBitmap() }
    val blurredBitmap = remember(layers?.blurredBackground) { layers?.blurredBackground?.asImageBitmap() }
    val fgBitmap = remember(layers?.foregroundMask) { layers?.foregroundMask?.asImageBitmap() }

    val blurCrossfadeAlpha by animateFloatAsState(
        targetValue = when {
            isHome -> 0.56f
            isEdit -> 0.28f
            runtime.showAuthChallenge -> 0.68f
            else -> 0f
        },
        animationSpec = tween(220),
        label = "blurCrossfadeAlpha"
    )

    val moodOverlayColor = when (runtime.resolvedMood()) {
        TimeOfDayMood.MORNING -> Color(0x26FBBF24)
        TimeOfDayMood.DAY -> Color(0x1038BDF8)
        TimeOfDayMood.EVENING -> Color(0x2EF97316)
        TimeOfDayMood.NIGHT, TimeOfDayMood.AUTO -> Color(0x52030712)
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF05070C))
            .pointerInput(runtime.surface) {
                if (runtime.surface == ShellSurface.HOME_PLACEHOLDER || runtime.surface == ShellSurface.EDIT_MODE) {
                    return@pointerInput
                }
                val tracker = VelocityTracker()
                var totalDrag = 0f
                detectVerticalDragGestures(
                    onDragStart = {
                        tracker.resetTracking()
                        totalDrag = 0f
                    },
                    onVerticalDrag = { change, dragAmount ->
                        change.consume()
                        tracker.addPosition(change.uptimeMillis, change.position)
                        if (dragAmount < 0f || totalDrag < 0f) {
                            totalDrag += dragAmount
                            val progress = (-totalDrag / (size.height * 0.36f)).coerceIn(0f, 1f)
                            stateMachine.onSwipeProgress(progress, tracker.calculateVelocity().y)
                        }
                    },
                    onDragEnd = {
                        stateMachine.settleUnlockGesture()
                    },
                    onDragCancel = {
                        stateMachine.wakeScreen()
                    }
                )
            }
            .pointerInput(runtime.surface) {
                detectTapGestures(
                    onLongPress = {
                        if (runtime.surface == ShellSurface.LOCKED) {
                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                            stateMachine.enterEditMode()
                        }
                    }
                )
            }
    ) {
        // LAYER 1: Unified Shared Wallpaper Stage
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    val combinedScale = stageScale * wakeScale.value * if (isHome) 1.04f else 1f
                    scaleX = combinedScale
                    scaleY = combinedScale
                    translationX = activeTilt.x * 7f
                    translationY = activeTilt.y * 5f
                }
        ) {
            if (bgBitmap != null) {
                Image(
                    bitmap = bgBitmap,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
            }
            if (blurredBitmap != null) {
                Image(
                    bitmap = blurredBitmap,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer { alpha = blurCrossfadeAlpha }
                )
            }

            // Time-of-day atmospheric glaze + Calm Reading Dim (zero RenderEffect blur)
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(moodOverlayColor)
            )
            if (runtime.config.calmReadingLight) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0x3805070D))
                )
            }

            // Compositional Guiding Light Points: Cached GPU Brushes (zero allocations in draw loop)
            if (runtime.config.rimLightEnabled && !runtime.config.powerSaveMode) {
                val glowAlpha = if (runtime.config.calmReadingLight) 0.08f else 0.24f
                Spacer(
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            translationX = activeTilt.x * 16f
                            translationY = activeTilt.y * 10f
                        }
                        .drawWithCache {
                            val topHalo = Brush.radialGradient(
                                colors = listOf(
                                    accentColor.copy(alpha = glowAlpha),
                                    Color.Transparent
                                ),
                                center = Offset(size.width * 0.5f, size.height * 0.08f),
                                radius = size.width * 0.85f
                            )
                            val seamHalo = Brush.radialGradient(
                                colors = listOf(
                                    Color.White.copy(alpha = glowAlpha * 0.8f),
                                    Color.Transparent
                                ),
                                center = Offset(size.width * 0.5f, size.height * 0.30f),
                                radius = size.width * 0.55f
                            )
                            onDrawBehind {
                                drawRect(brush = topHalo)
                                drawRect(brush = seamHalo)
                            }
                        }
                )
            }

            // LAYER 2: Clock Behind Subject
            if (!isHome && runtime.config.clockPlacement == DepthPlacement.BEHIND_SUBJECT) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(top = statusTop + 56.dp)
                        .graphicsLayer {
                            alpha = lockAlpha
                            translationY = lockTranslateY
                        },
                    contentAlignment = Alignment.TopCenter
                ) {
                    DepthClockLayer(
                        timeText = timeText,
                        dateText = dateText,
                        material = runtime.config.clockMaterial,
                        fontChoice = runtime.config.clockFont,
                        stretchY = runtime.config.clockStretchY,
                        placement = runtime.config.clockPlacement,
                        autoOcclusionGuard = runtime.config.autoOcclusionGuard,
                        hasForegroundMask = fgBitmap != null,
                        palette = runtime.palette,
                        tiltX = activeTilt.x,
                        tiltY = activeTilt.y
                    )
                }
            }

            // LAYER 3: Depth Foreground Subject Mask
            if (fgBitmap != null) {
                Image(
                    bitmap = fgBitmap,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            translationX = activeTilt.x * 10f
                            translationY = activeTilt.y * 8f
                            alpha = if (isHome) 0.16f else 1f
                        }
                )
            }

            // LAYER 3B: Clock Above Subject
            if (!isHome && runtime.config.clockPlacement == DepthPlacement.ABOVE_SUBJECT) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(top = statusTop + 56.dp)
                        .graphicsLayer {
                            alpha = lockAlpha
                            translationY = lockTranslateY
                        },
                    contentAlignment = Alignment.TopCenter
                ) {
                    DepthClockLayer(
                        timeText = timeText,
                        dateText = dateText,
                        material = runtime.config.clockMaterial,
                        fontChoice = runtime.config.clockFont,
                        stretchY = runtime.config.clockStretchY,
                        placement = runtime.config.clockPlacement,
                        autoOcclusionGuard = runtime.config.autoOcclusionGuard,
                        hasForegroundMask = fgBitmap != null,
                        palette = runtime.palette,
                        tiltX = activeTilt.x,
                        tiltY = activeTilt.y
                    )
                }
            }
        }

        // LAYER 4: Lockscreen Foreground Interactive Widgets & Actions
        if (!isHome) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = statusTop + 8.dp, bottom = navBottom + 14.dp, start = 16.dp, end = 16.dp)
                    .graphicsLayer {
                        alpha = lockAlpha
                        translationY = lockTranslateY
                    },
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                // Top minimal status / edit bar
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = runtime.resolvedMood().label,
                            color = Color.White.copy(alpha = 0.72f),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium
                        )
                        if (runtime.config.dndEnabled) {
                            Icon(
                                imageVector = Icons.Rounded.NotificationsOff,
                                contentDescription = "DND",
                                tint = accentColor,
                                modifier = Modifier.size(14.dp)
                            )
                        }
                        if (runtime.config.powerSaveMode) {
                            Icon(
                                imageVector = Icons.Rounded.BatterySaver,
                                contentDescription = "PowerSave",
                                tint = Color(0xFF4ADE80),
                                modifier = Modifier.size(14.dp)
                            )
                        }
                        if (runtime.timerRemainingSec > 0) {
                            val m = runtime.timerRemainingSec / 60
                            val s = runtime.timerRemainingSec % 60
                            Text(
                                text = "%02d:%02d".format(m, s),
                                color = accentColor,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        SmallGlassIconButton(
                            onClick = { stateMachine.openControlHub(HubSection.DASHBOARD) }
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Tune,
                                contentDescription = "Центр управления",
                                tint = if (systemStatus.missingCount > 0) Color(0xFFFBBF24) else Color.White,
                                modifier = Modifier.size(15.dp)
                            )
                        }
                        SmallGlassIconButton(
                            onClick = { stateMachine.enterEditMode() }
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Edit,
                                contentDescription = "Редактировать",
                                tint = Color.White,
                                modifier = Modifier.size(15.dp)
                            )
                        }
                    }
                }

                // Edit-mode interactive stretch drag bar positioned just below clock
                if (isEdit) {
                    var dragStartStretch by remember { mutableFloatStateOf(runtime.config.clockStretchY) }
                    Box(
                        modifier = Modifier
                            .align(Alignment.CenterHorizontally)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xCC0F141E))
                            .border(1.dp, Color.White.copy(alpha = 0.25f), RoundedCornerShape(14.dp))
                            .pointerInput(Unit) {
                                detectVerticalDragGestures(
                                    onDragStart = { dragStartStretch = runtime.config.clockStretchY },
                                    onVerticalDrag = { change, dragAmount ->
                                        change.consume()
                                        dragStartStretch = (dragStartStretch + dragAmount / 240f).coerceIn(0.85f, 1.45f)
                                        stateMachine.updateConfig { it.copy(clockStretchY = dragStartStretch) }
                                    }
                                )
                            }
                            .padding(horizontal = 14.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = "↕ Потяните высоту часов (${String.format(Locale.US, "%.2f", runtime.config.clockStretchY)}x)",
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                } else {
                    Spacer(modifier = Modifier.height(1.dp))
                }

                // Bottom Stack: Mini-player + Smart Notifications + Bottom Quick Actions
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    if (runtime.config.showMiniPlayer && !isEdit) {
                        MiniPlayerCard(
                            title = runtime.currentTrack.title,
                            artist = runtime.currentTrack.artist,
                            durationLabel = runtime.currentTrack.durationLabel,
                            progress = runtime.currentTrack.progress,
                            isPlaying = runtime.isPlaying,
                            accentColor = accentColor,
                            onPrev = { stateMachine.prevTrack() },
                            onTogglePlay = { stateMachine.togglePlayPause() },
                            onNext = { stateMachine.nextTrack() }
                        )
                    }

                    if (!isEdit) {
                        if (runtime.config.dndEnabled) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(Color(0xBA0E131D))
                                    .border(1.dp, Color.White.copy(alpha = 0.1f), RoundedCornerShape(18.dp))
                                    .padding(horizontal = 14.dp, vertical = 10.dp)
                            ) {
                                Text(
                                    text = "Режим «Не беспокоить» активен — тихий экран",
                                    color = Color.White.copy(alpha = 0.72f),
                                    fontSize = 12.sp
                                )
                            }
                        } else {
                            runtime.notifications
                                .filter { it.appName !in runtime.config.hiddenNotifApps }
                                .take(2)
                                .forEach { item ->
                                var offsetX by remember(item.id) { mutableFloatStateOf(0f) }
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .graphicsLayer {
                                            translationX = offsetX
                                            alpha = (1f - kotlin.math.abs(offsetX) / 360f).coerceIn(0f, 1f)
                                        }
                                        .clip(RoundedCornerShape(18.dp))
                                        .background(Color(0xC20E131D))
                                        .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(18.dp))
                                        .pointerInput(item.id) {
                                            detectHorizontalDragGestures(
                                                onHorizontalDrag = { change, dragAmount ->
                                                    change.consume()
                                                    offsetX += dragAmount
                                                },
                                                onDragEnd = {
                                                    if (kotlin.math.abs(offsetX) > 160f) {
                                                        stateMachine.dismissNotification(item.id)
                                                    } else {
                                                        offsetX = 0f
                                                    }
                                                }
                                            )
                                        }
                                        .padding(horizontal = 14.dp, vertical = 10.dp)
                                ) {
                                    Column {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(
                                                text = "${item.appName} · ${item.title}",
                                                color = Color.White,
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = item.timeLabel,
                                                color = Color.White.copy(alpha = 0.55f),
                                                fontSize = 11.sp
                                            )
                                        }
                                        Spacer(modifier = Modifier.height(2.dp))
                                        Text(
                                            text = if (runtime.config.hideNotificationText) {
                                                "Содержимое скрыто до разблокировки"
                                            } else {
                                                item.preview
                                            },
                                            color = Color.White.copy(alpha = 0.72f),
                                            fontSize = 12.sp,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Bottom quick action buttons + unlock hint
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 4.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        QuickActionButton(
                            action = runtime.config.leftAction,
                            active = runtime.config.leftAction == QuickActionId.FLASHLIGHT && runtime.flashlightOn,
                            accentColor = accentColor,
                            onClick = {
                                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                handleQuickAction(
                                    action = runtime.config.leftAction,
                                    runtime = runtime,
                                    stateMachine = stateMachine,
                                    onToggleFlashlight = onToggleFlashlight
                                )
                            }
                        )

                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clickable { stateMachine.requestUnlock() }
                                .padding(horizontal = 12.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = "Свайп вверх · ${runtime.config.lockMethod.label}",
                                color = Color.White.copy(alpha = 0.7f),
                                fontSize = 11.sp
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Box(
                                modifier = Modifier
                                    .width(96.dp)
                                    .height(4.dp)
                                    .clip(CircleShape)
                                    .background(Color.White.copy(alpha = 0.72f))
                            )
                        }

                        QuickActionButton(
                            action = runtime.config.rightAction,
                            active = runtime.config.rightAction == QuickActionId.TIMER && runtime.timerRemainingSec > 0,
                            accentColor = accentColor,
                            onClick = {
                                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                handleQuickAction(
                                    action = runtime.config.rightAction,
                                    runtime = runtime,
                                    stateMachine = stateMachine,
                                    onToggleFlashlight = onToggleFlashlight
                                )
                            }
                        )
                    }
                }
            }
        }

        // Security Auth Challenge Modal (Pattern / PIN / Biometric)
        AnimatedVisibility(
            visible = runtime.showAuthChallenge,
            enter = fadeIn(tween(180)),
            exit = fadeOut(tween(180))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xD9070B13))
                    .padding(24.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Lock,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(28.dp)
                    )
                    Text(
                        text = when (runtime.config.lockMethod) {
                            LockMethod.BIOMETRIC -> "Подтвердите личность"
                            LockMethod.PATTERN -> "Нарисуйте узор (Z: 1-2-3-5-7)"
                            LockMethod.PIN -> "Введите PIN (2580)"
                            LockMethod.NONE -> "Разблокировка"
                        },
                        color = Color.White,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold
                    )

                    if (runtime.authError != null) {
                        Text(
                            text = runtime.authError,
                            color = Color(0xFFFCA5A5),
                            fontSize = 12.sp
                        )
                    }

                    when (runtime.config.lockMethod) {
                        LockMethod.BIOMETRIC -> {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(accentColor)
                                        .clickable { onLaunchBiometric() }
                                        .padding(horizontal = 20.dp, vertical = 12.dp)
                                ) {
                                    Text(
                                        text = "Сканировать отпечаток",
                                        color = Color.Black,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 13.sp
                                    )
                                }
                                PinUnlockPad(
                                    accentColor = accentColor,
                                    onSuccess = { stateMachine.completeUnlock() },
                                    onError = { stateMachine.setAuthError(it) }
                                )
                            }
                        }
                        LockMethod.PATTERN -> {
                            PatternLockGrid(
                                accentColor = accentColor,
                                onSuccess = { stateMachine.completeUnlock() },
                                onError = { stateMachine.setAuthError(it) }
                            )
                        }
                        LockMethod.PIN -> {
                            PinUnlockPad(
                                accentColor = accentColor,
                                onSuccess = { stateMachine.completeUnlock() },
                                onError = { stateMachine.setAuthError(it) }
                            )
                        }
                        LockMethod.NONE -> Unit
                    }

                    Text(
                        text = "Отмена",
                        color = Color.White.copy(alpha = 0.7f),
                        fontSize = 13.sp,
                        modifier = Modifier
                            .clickable { stateMachine.cancelAuthChallenge() }
                            .padding(8.dp)
                    )
                }
            }
        }

        // Interactive Edit Mode Bottom Sheet (Material, Font, Depth, Presets, Daily Mood, Safe Reset)
        AnimatedVisibility(
            visible = isEdit,
            enter = fadeIn(tween(180)),
            exit = fadeOut(tween(180)),
            modifier = Modifier.align(Alignment.BottomCenter)
        ) {
            EditModePanel(
                runtime = runtime,
                accentColor = accentColor,
                onPickWallpaper = onPickWallpaper,
                stateMachine = stateMachine,
                bottomPadding = navBottom + 10.dp
            )
        }

        // Seamless Home Screen Launcher Placeholder
        AnimatedVisibility(
            visible = isHome,
            enter = fadeIn(tween(240)),
            exit = fadeOut(tween(200))
        ) {
            HomePlaceholderSurface(
                runtime = runtime,
                accentColor = accentColor,
                topPadding = statusTop + 16.dp,
                bottomPadding = navBottom + 20.dp,
                onRelock = { stateMachine.relock() },
                onOpenEdit = { stateMachine.enterEditMode() },
                onOpenHub = { stateMachine.openControlHub(HubSection.DASHBOARD) }
            )
        }

        // Control Hub Overlay (Dashboard Status Card, Quick Presets, 5 Settings Sections)
        AnimatedVisibility(
            visible = runtime.showControlHub,
            enter = fadeIn(tween(180)),
            exit = fadeOut(tween(180))
        ) {
            ControlHubOverlay(
                runtime = runtime,
                systemStatus = systemStatus,
                accentColor = accentColor,
                topPadding = statusTop,
                bottomPadding = navBottom,
                stateMachine = stateMachine,
                onFixOverlay = onFixOverlay,
                onFixNotifications = onFixNotifications,
                onFixBattery = onFixBattery,
                onRequestHomeRole = onRequestHomeRole,
                onPickWallpaper = onPickWallpaper
            )
        }

        // 3-Step First-Launch Onboarding Overlay
        AnimatedVisibility(
            visible = runtime.showOnboarding,
            enter = fadeIn(tween(180)),
            exit = fadeOut(tween(180))
        ) {
            OnboardingOverlay(
                runtime = runtime,
                systemStatus = systemStatus,
                accentColor = accentColor,
                topPadding = statusTop,
                bottomPadding = navBottom,
                stateMachine = stateMachine,
                onFixOverlay = onFixOverlay,
                onFixNotifications = onFixNotifications,
                onFixBattery = onFixBattery,
                onPickWallpaper = onPickWallpaper
            )
        }
    }
}

@Composable
private fun EditModePanel(
    runtime: LockscreenRuntimeState,
    accentColor: Color,
    onPickWallpaper: () -> Unit,
    stateMachine: LockscreenStateMachine,
    bottomPadding: androidx.compose.ui.unit.Dp
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 12.dp, end = 12.dp, bottom = bottomPadding)
            .clip(RoundedCornerShape(24.dp))
            .background(Color(0xEE0C1018))
            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(24.dp))
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Редактор Aether",
                color = Color.White,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "+1 мин",
                    color = accentColor,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color.White.copy(alpha = 0.08f))
                        .clickable { stateMachine.bumpPreviewMinute() }
                        .padding(horizontal = 8.dp, vertical = 5.dp)
                )
                Text(
                    text = "Сброс",
                    color = Color(0xFFFCA5A5),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color.White.copy(alpha = 0.08f))
                        .clickable { stateMachine.safeResetToDefaults() }
                        .padding(horizontal = 8.dp, vertical = 5.dp)
                )
                Text(
                    text = "Готово",
                    color = Color.Black,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color.White)
                        .clickable { stateMachine.exitEditMode() }
                        .padding(horizontal = 10.dp, vertical = 5.dp)
                )
            }
        }

        // Row 1: Materials
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            ClockMaterial.entries.forEach { mat ->
                SelectableOption(
                    label = mat.label,
                    selected = runtime.config.clockMaterial == mat,
                    accentColor = accentColor,
                    onClick = { stateMachine.updateConfig { it.copy(clockMaterial = mat) } }
                )
            }
        }

        // Row 2: Fonts
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            ClockFontFamily.entries.forEach { font ->
                SelectableOption(
                    label = font.label,
                    selected = runtime.config.clockFont == font,
                    accentColor = accentColor,
                    onClick = { stateMachine.updateConfig { it.copy(clockFont = font) } }
                )
            }
        }

        // Row 3: Wallpapers + Gallery Picker
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .background(accentColor.copy(alpha = 0.22f))
                    .border(1.dp, accentColor.copy(alpha = 0.6f), RoundedCornerShape(10.dp))
                    .clickable { onPickWallpaper() }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Image,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(14.dp)
                    )
                    Text(
                        text = "Своё фото (ML Kit)",
                        color = Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
            WallpaperPreset.entries.forEach { preset ->
                SelectableOption(
                    label = preset.label,
                    selected = runtime.config.wallpaperPreset == preset,
                    accentColor = accentColor,
                    onClick = { stateMachine.updateConfig { it.copy(wallpaperPreset = preset) } }
                )
            }
        }

        // Row 4: Depth, Lock Method, Mood, Power Save, DND
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            SelectableOption(
                label = runtime.config.clockPlacement.label,
                selected = runtime.config.clockPlacement == DepthPlacement.BEHIND_SUBJECT,
                accentColor = accentColor,
                onClick = {
                    val next = if (runtime.config.clockPlacement == DepthPlacement.BEHIND_SUBJECT) {
                        DepthPlacement.ABOVE_SUBJECT
                    } else {
                        DepthPlacement.BEHIND_SUBJECT
                    }
                    stateMachine.updateConfig { it.copy(clockPlacement = next) }
                }
            )
            SelectableOption(
                label = if (runtime.config.autoOcclusionGuard) "Защита ≤30%" else "Без лимита",
                selected = runtime.config.autoOcclusionGuard,
                accentColor = accentColor,
                onClick = {
                    stateMachine.updateConfig { it.copy(autoOcclusionGuard = !it.autoOcclusionGuard) }
                }
            )
            SelectableOption(
                label = "Защита: ${runtime.config.lockMethod.label}",
                selected = runtime.config.lockMethod != LockMethod.NONE,
                accentColor = accentColor,
                onClick = {
                    val entries = LockMethod.entries
                    val next = entries[(entries.indexOf(runtime.config.lockMethod) + 1) % entries.size]
                    stateMachine.updateConfig { it.copy(lockMethod = next) }
                }
            )
            SelectableOption(
                label = if (runtime.config.dndEnabled) "DND Вкл" else "DND Выкл",
                selected = runtime.config.dndEnabled,
                accentColor = accentColor,
                onClick = { stateMachine.updateConfig { it.copy(dndEnabled = !it.dndEnabled) } }
            )
            SelectableOption(
                label = if (runtime.config.calmReadingLight) "Спокойный свет" else "Обычный свет",
                selected = runtime.config.calmReadingLight,
                accentColor = accentColor,
                onClick = { stateMachine.updateConfig { it.copy(calmReadingLight = !it.calmReadingLight) } }
            )
            SelectableOption(
                label = if (runtime.config.powerSaveMode) "Энергосбер." else "120 FPS",
                selected = runtime.config.powerSaveMode,
                accentColor = accentColor,
                onClick = { stateMachine.updateConfig { it.copy(powerSaveMode = !it.powerSaveMode) } }
            )
        }
    }
}

@Composable
private fun SelectableOption(
    label: String,
    selected: Boolean,
    accentColor: Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (selected) Color.White else Color.White.copy(alpha = 0.08f))
            .border(
                width = 1.dp,
                color = if (selected) accentColor else Color.White.copy(alpha = 0.12f),
                shape = RoundedCornerShape(10.dp)
            )
            .clickable { onClick() }
            .padding(horizontal = 10.dp, vertical = 6.dp)
    ) {
        Text(
            text = label,
            color = if (selected) Color.Black else Color.White.copy(alpha = 0.85f),
            fontSize = 11.sp,
            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal
        )
    }
}

@Composable
private fun MiniPlayerCard(
    title: String,
    artist: String,
    durationLabel: String,
    progress: Float,
    isPlaying: Boolean,
    accentColor: Color,
    onPrev: () -> Unit,
    onTogglePlay: () -> Unit,
    onNext: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(Color(0xC70E131D))
            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(18.dp))
            .padding(horizontal = 14.dp, vertical = 10.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(accentColor.copy(alpha = 0.25f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.MusicNote,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(18.dp)
                    )
                }
                Column {
                    Text(
                        text = title,
                        color = Color.White,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "$artist · $durationLabel",
                        color = Color.White.copy(alpha = 0.65f),
                        fontSize = 11.sp,
                        maxLines = 1
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Rounded.SkipPrevious,
                    contentDescription = "Prev",
                    tint = Color.White,
                    modifier = Modifier
                        .size(28.dp)
                        .clickable { onPrev() }
                        .padding(4.dp)
                )
                Icon(
                    imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                    contentDescription = "PlayPause",
                    tint = Color.White,
                    modifier = Modifier
                        .size(32.dp)
                        .clickable { onTogglePlay() }
                        .padding(4.dp)
                )
                Icon(
                    imageVector = Icons.Rounded.SkipNext,
                    contentDescription = "Next",
                    tint = Color.White,
                    modifier = Modifier
                        .size(28.dp)
                        .clickable { onNext() }
                        .padding(4.dp)
                )
            }
        }
        Spacer(modifier = Modifier.height(8.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(3.dp)
                .clip(CircleShape)
                .background(Color.White.copy(alpha = 0.14f))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(progress)
                    .height(3.dp)
                    .background(accentColor)
            )
        }
    }
}

@Composable
private fun QuickActionButton(
    action: QuickActionId,
    active: Boolean,
    accentColor: Color,
    onClick: () -> Unit
) {
    val icon = when (action) {
        QuickActionId.FLASHLIGHT -> Icons.Rounded.FlashlightOn
        QuickActionId.CAMERA -> Icons.Rounded.CameraAlt
        QuickActionId.TIMER -> Icons.Rounded.Timer
        QuickActionId.MUTE -> Icons.Rounded.VolumeOff
        QuickActionId.MUSIC -> Icons.Rounded.MusicNote
        QuickActionId.NOTES -> Icons.Rounded.Layers
    }

    Box(
        modifier = Modifier
            .size(46.dp)
            .clip(CircleShape)
            .background(if (active) accentColor else Color(0xB80E131D))
            .border(1.dp, Color.White.copy(alpha = 0.22f), CircleShape)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = action.label,
            tint = if (active) Color.Black else Color.White,
            modifier = Modifier.size(20.dp)
        )
    }
}

@Composable
private fun SmallGlassIconButton(
    onClick: () -> Unit,
    content: @Composable () -> Unit
) {
    Box(
        modifier = Modifier
            .size(34.dp)
            .clip(CircleShape)
            .background(Color(0x990F141E))
            .border(1.dp, Color.White.copy(alpha = 0.18f), CircleShape)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        content()
    }
}

@Composable
private fun HomePlaceholderSurface(
    runtime: LockscreenRuntimeState,
    accentColor: Color,
    topPadding: androidx.compose.ui.unit.Dp,
    bottomPadding: androidx.compose.ui.unit.Dp,
    onRelock: () -> Unit,
    onOpenEdit: () -> Unit,
    onOpenHub: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(top = topPadding, bottom = bottomPadding, start = 18.dp, end = 18.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Aether Launcher",
                    color = Color.White,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "Общий слой обоев · Бесшовный переход",
                    color = Color.White.copy(alpha = 0.65f),
                    fontSize = 12.sp
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xCC111622))
                        .border(1.dp, accentColor.copy(alpha = 0.45f), RoundedCornerShape(12.dp))
                        .clickable { onOpenHub() }
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text(
                        text = "Центр",
                        color = accentColor,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xCC111622))
                        .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(12.dp))
                        .clickable { onRelock() }
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text(
                        text = "Заблокировать",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }

        // Future modular widget grid slot inheriting active Lockscreen material
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                LauncherTile(
                    title = "Стиль часов",
                    subtitle = runtime.config.clockMaterial.label,
                    icon = Icons.Rounded.AccessTime,
                    accentColor = accentColor,
                    material = runtime.config.clockMaterial,
                    calmReadingLight = runtime.config.calmReadingLight,
                    onClick = onOpenEdit,
                    modifier = Modifier.weight(1f)
                )
                LauncherTile(
                    title = "Защита",
                    subtitle = runtime.config.lockMethod.label,
                    icon = Icons.Rounded.Shield,
                    accentColor = accentColor,
                    material = runtime.config.clockMaterial,
                    calmReadingLight = runtime.config.calmReadingLight,
                    onClick = onOpenEdit,
                    modifier = Modifier.weight(1f)
                )
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                LauncherTile(
                    title = "Настроение",
                    subtitle = runtime.resolvedMood().label,
                    icon = Icons.Rounded.WbSunny,
                    accentColor = accentColor,
                    material = runtime.config.clockMaterial,
                    calmReadingLight = runtime.config.calmReadingLight,
                    onClick = onOpenEdit,
                    modifier = Modifier.weight(1f)
                )
                LauncherTile(
                    title = "Сброс вида",
                    subtitle = "Безопасный режим",
                    icon = Icons.Rounded.Refresh,
                    accentColor = accentColor,
                    material = runtime.config.clockMaterial,
                    calmReadingLight = runtime.config.calmReadingLight,
                    onClick = onRelock,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Dock Placeholder inheriting unified material brush
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(
                    unifiedMaterialBrush(
                        runtime.config.clockMaterial,
                        accentColor,
                        runtime.config.calmReadingLight
                    )
                )
                .border(
                    width = 1.dp,
                    color = if (runtime.config.clockMaterial == ClockMaterial.GHOST_RIM) {
                        accentColor.copy(alpha = 0.65f)
                    } else {
                        Color.White.copy(alpha = if (runtime.config.calmReadingLight) 0.1f else 0.18f)
                    },
                    shape = RoundedCornerShape(22.dp)
                )
                .padding(horizontal = 18.dp, vertical = 14.dp),
            horizontalArrangement = Arrangement.SpaceAround
        ) {
            listOf("Телефон", "Камера", "Музыка", "Настройки").forEach { app ->
                Text(
                    text = app,
                    color = Color.White.copy(alpha = 0.86f),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}

@Composable
private fun LauncherTile(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    accentColor: Color,
    material: ClockMaterial,
    calmReadingLight: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(20.dp))
            .background(unifiedMaterialBrush(material, accentColor, calmReadingLight))
            .border(
                width = 1.dp,
                color = if (material == ClockMaterial.GHOST_RIM) {
                    accentColor.copy(alpha = 0.65f)
                } else {
                    Color.White.copy(alpha = if (calmReadingLight) 0.1f else 0.18f)
                },
                shape = RoundedCornerShape(20.dp)
            )
            .clickable { onClick() }
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = title,
            tint = accentColor,
            modifier = Modifier.size(20.dp)
        )
        Text(
            text = title,
            color = Color.White,
            fontSize = 13.sp,
            fontWeight = FontWeight.SemiBold
        )
        Text(
            text = subtitle,
            color = Color.White.copy(alpha = 0.66f),
            fontSize = 11.sp
        )
    }
}

private fun unifiedMaterialBrush(
    material: ClockMaterial,
    accentColor: Color,
    calmReadingLight: Boolean
): Brush {
    val highlightAlpha = if (calmReadingLight) 0.08f else 0.18f
    return when (material) {
        ClockMaterial.LIQUID_GLASS -> Brush.verticalGradient(
            listOf(Color.White.copy(alpha = highlightAlpha), Color(0xC00D111A))
        )
        ClockMaterial.FROSTED_SATIN -> Brush.verticalGradient(
            listOf(Color(0xE0181D2A), Color(0xE00C1018))
        )
        ClockMaterial.BRUSHED_CHROME -> Brush.linearGradient(
            listOf(Color.White.copy(alpha = highlightAlpha), Color(0xDE161B26), Color(0xE60B0F17))
        )
        ClockMaterial.GHOST_RIM -> Brush.verticalGradient(
            listOf(Color(0x66080B12), Color(0x66080B12))
        )
        ClockMaterial.ADAPTIVE_TINT -> Brush.verticalGradient(
            listOf(accentColor.copy(alpha = 0.22f), Color(0xD40A0E16))
        )
    }
}

private fun handleQuickAction(
    action: QuickActionId,
    runtime: LockscreenRuntimeState,
    stateMachine: LockscreenStateMachine,
    onToggleFlashlight: (Boolean) -> Unit
) {
    when (action) {
        QuickActionId.FLASHLIGHT -> onToggleFlashlight(!runtime.flashlightOn)
        QuickActionId.TIMER -> stateMachine.toggleQuickTimer()
        QuickActionId.MUSIC -> stateMachine.togglePlayPause()
        QuickActionId.MUTE -> stateMachine.updateConfig { it.copy(dndEnabled = !it.dndEnabled) }
        QuickActionId.CAMERA, QuickActionId.NOTES -> stateMachine.requestUnlock()
    }
}
