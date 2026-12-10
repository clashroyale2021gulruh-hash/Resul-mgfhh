package com.aether.shell.ui.hub

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.BatterySaver
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.NotificationsOff
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aether.shell.state.ClockFontFamily
import com.aether.shell.state.ClockMaterial
import com.aether.shell.state.DepthPlacement
import com.aether.shell.state.HubSection
import com.aether.shell.state.LockMethod
import com.aether.shell.state.LockscreenRuntimeState
import com.aether.shell.state.LockscreenStateMachine
import com.aether.shell.state.SystemReadinessStatus
import com.aether.shell.state.TimeOfDayMood
import com.aether.shell.state.WallpaperPreset
import java.util.Locale

private data class HubQuickPreset(
    val id: String,
    val title: String,
    val subtitle: String,
    val material: ClockMaterial,
    val font: ClockFontFamily,
    val mood: TimeOfDayMood,
    val calm: Boolean
)

private val QUICK_PRESETS = listOf(
    HubQuickPreset("liquid", "Liquid Glass", "Стекло · Блики", ClockMaterial.LIQUID_GLASS, ClockFontFamily.CONDENSED, TimeOfDayMood.DAY, false),
    HubQuickPreset("chrome", "Brushed Chrome", "Жидкий металл", ClockMaterial.BRUSHED_CHROME, ClockFontFamily.EDITORIAL_SERIF, TimeOfDayMood.MORNING, false),
    HubQuickPreset("mist", "Soft Mist", "Матовый сатин", ClockMaterial.FROSTED_SATIN, ClockFontFamily.ROUNDED, TimeOfDayMood.AUTO, false),
    HubQuickPreset("night", "Ночной", "Бережный свет", ClockMaterial.GHOST_RIM, ClockFontFamily.NEO_GROTESK, TimeOfDayMood.NIGHT, true)
)

@Composable
fun ControlHubOverlay(
    runtime: LockscreenRuntimeState,
    systemStatus: SystemReadinessStatus,
    accentColor: Color,
    topPadding: Dp,
    bottomPadding: Dp,
    stateMachine: LockscreenStateMachine,
    onFixOverlay: () -> Unit,
    onFixNotifications: () -> Unit,
    onFixBattery: () -> Unit,
    onRequestHomeRole: () -> Unit,
    onPickWallpaper: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xF5090B10))
            .padding(top = topPadding + 10.dp, bottom = bottomPadding + 10.dp, start = 14.dp, end = 14.dp)
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Aether · Центр управления",
                    color = Color.White,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = if (systemStatus.missingCount == 0 && runtime.config.lockscreenEnabled) {
                        "Система готова · Все разрешения активны"
                    } else {
                        "Требуется проверка: ${systemStatus.missingCount} разреш."
                    },
                    color = if (systemStatus.missingCount == 0) Color(0xFF4ADE80) else Color(0xFFFBBF24),
                    fontSize = 12.sp
                )
            }
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(Color.White.copy(alpha = 0.08f))
                    .clickable { stateMachine.closeControlHub() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.Close,
                    contentDescription = "Закрыть",
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // 5-Tab Section Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(Color(0xFF11151E))
                .border(1.dp, Color.White.copy(alpha = 0.1f), RoundedCornerShape(14.dp))
                .padding(4.dp)
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            HubSection.entries.forEach { section ->
                val active = runtime.activeHubSection == section
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (active) accentColor else Color.Transparent)
                        .clickable { stateMachine.selectHubSection(section) }
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text(
                        text = section.label,
                        color = if (active) Color.Black else Color.White.copy(alpha = 0.78f),
                        fontSize = 12.sp,
                        fontWeight = if (active) FontWeight.SemiBold else FontWeight.Medium
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Scrollable Hub Content
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (runtime.activeHubSection) {
                HubSection.DASHBOARD -> {
                    // System Status Card
                    HubCard {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Статус системы",
                                    color = Color.White,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                                Text(
                                    text = if (runtime.config.lockscreenEnabled) "Экран блокировки активен" else "Экран на паузе",
                                    color = Color.White.copy(alpha = 0.65f),
                                    fontSize = 11.sp
                                )
                            }
                            HubActionChip(
                                label = if (runtime.config.lockscreenEnabled) "Вкл" else "Выкл",
                                active = runtime.config.lockscreenEnabled,
                                accentColor = accentColor,
                                onClick = {
                                    stateMachine.updateConfig { it.copy(lockscreenEnabled = !it.lockscreenEnabled) }
                                }
                            )
                        }

                        PermissionStatusRow(
                            title = "Поверх других окон",
                            subtitle = "Показ при включении экрана",
                            granted = systemStatus.overlayGranted,
                            accentColor = accentColor,
                            onFix = onFixOverlay
                        )
                        PermissionStatusRow(
                            title = "Доступ к уведомлениям",
                            subtitle = "Карточки сообщений и плеер",
                            granted = systemStatus.notificationAccessGranted,
                            accentColor = accentColor,
                            onFix = onFixNotifications
                        )
                        PermissionStatusRow(
                            title = "Без ограничений батареи",
                            subtitle = "Стабильная работа в фоне",
                            granted = systemStatus.batteryUnrestricted,
                            accentColor = accentColor,
                            onFix = onFixBattery
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            HubPrimaryButton(
                                label = "Проверить работу",
                                accentColor = accentColor,
                                onClick = {
                                    stateMachine.closeControlHub()
                                    stateMachine.wakeScreen()
                                },
                                modifier = Modifier.weight(1f)
                            )
                            HubSecondaryButton(
                                label = "Мастер запуска",
                                onClick = { stateMachine.openOnboarding() },
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }

                    // Quick Presets Strip
                    HubCard {
                        Text(
                            text = "Быстрый выбор пресетов",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            QUICK_PRESETS.forEach { preset ->
                                val selected =
                                    runtime.config.clockMaterial == preset.material &&
                                        runtime.config.clockFont == preset.font
                                Column(
                                    modifier = Modifier
                                        .width(172.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(Color(0xFF0A0D14))
                                        .border(
                                            1.dp,
                                            if (selected) accentColor else Color.White.copy(alpha = 0.1f),
                                            RoundedCornerShape(14.dp)
                                        )
                                        .padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Text(
                                        text = preset.title,
                                        color = Color.White,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = preset.subtitle,
                                        color = Color.White.copy(alpha = 0.62f),
                                        fontSize = 11.sp,
                                        maxLines = 1
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Box(
                                            modifier = Modifier
                                                .weight(1f)
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(if (selected) accentColor else Color.White.copy(alpha = 0.12f))
                                                .clickable {
                                                    stateMachine.updateConfig {
                                                        it.copy(
                                                            clockMaterial = preset.material,
                                                            clockFont = preset.font,
                                                            mood = preset.mood,
                                                            calmReadingLight = preset.calm
                                                        )
                                                    }
                                                }
                                                .padding(vertical = 6.dp),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = if (selected) "Активен" else "Применить",
                                                color = if (selected) Color.Black else Color.White,
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.SemiBold
                                            )
                                        }
                                        Box(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(Color.White.copy(alpha = 0.08f))
                                                .clickable {
                                                    stateMachine.updateConfig {
                                                        it.copy(
                                                            clockMaterial = preset.material,
                                                            clockFont = preset.font,
                                                            mood = preset.mood,
                                                            calmReadingLight = preset.calm
                                                        )
                                                    }
                                                    stateMachine.enterEditMode()
                                                }
                                                .padding(horizontal = 8.dp, vertical = 6.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.Edit,
                                                contentDescription = "Изменить",
                                                tint = Color.White,
                                                modifier = Modifier.size(14.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Future Home Launcher Hook
                    HubCard {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Home,
                                contentDescription = null,
                                tint = accentColor,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = "Задел под домашний экран (Launcher)",
                                color = Color.White,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Text(
                            text = "Единый Слой 1 и стиль «${runtime.config.clockMaterial.label}» готовы для роли лаунчера (ROLE_HOME).",
                            color = Color.White.copy(alpha = 0.68f),
                            fontSize = 12.sp
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            HubPrimaryButton(
                                label = "Открыть макет стола",
                                accentColor = accentColor,
                                onClick = {
                                    stateMachine.closeControlHub()
                                    stateMachine.completeUnlock()
                                },
                                modifier = Modifier.weight(1f)
                            )
                            HubSecondaryButton(
                                label = if (systemStatus.isDefaultLauncher) "Лаунчер активен" else "Роль HOME",
                                onClick = onRequestHomeRole,
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }

                HubSection.LOCKSCREEN -> {
                    HubCard {
                        Text(
                            text = "Материал и шрифт часов",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            ClockMaterial.entries.forEach { mat ->
                                HubActionChip(
                                    label = mat.label,
                                    active = runtime.config.clockMaterial == mat,
                                    accentColor = accentColor,
                                    onClick = { stateMachine.updateConfig { it.copy(clockMaterial = mat) } }
                                )
                            }
                        }
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            ClockFontFamily.entries.forEach { font ->
                                HubActionChip(
                                    label = font.label,
                                    active = runtime.config.clockFont == font,
                                    accentColor = accentColor,
                                    onClick = { stateMachine.updateConfig { it.copy(clockFont = font) } }
                                )
                            }
                        }
                        Text(
                            text = "Высота цифр: ${String.format(Locale.US, "%.2f", runtime.config.clockStretchY)}x",
                            color = Color.White.copy(alpha = 0.78f),
                            fontSize = 12.sp
                        )
                        Slider(
                            value = runtime.config.clockStretchY,
                            onValueChange = { valNext ->
                                stateMachine.updateConfig { it.copy(clockStretchY = valNext) }
                            },
                            valueRange = 0.85f..1.45f,
                            colors = SliderDefaults.colors(
                                thumbColor = accentColor,
                                activeTrackColor = accentColor
                            )
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            HubActionChip(
                                label = runtime.config.clockPlacement.label,
                                active = runtime.config.clockPlacement == DepthPlacement.BEHIND_SUBJECT,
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
                            HubActionChip(
                                label = if (runtime.config.autoOcclusionGuard) "Защита ≤30%" else "Без лимита",
                                active = runtime.config.autoOcclusionGuard,
                                accentColor = accentColor,
                                onClick = {
                                    stateMachine.updateConfig { it.copy(autoOcclusionGuard = !it.autoOcclusionGuard) }
                                }
                            )
                        }
                    }

                    HubCard {
                        Text(
                            text = "Обои и способ защиты",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            HubActionChip(
                                label = "Своё фото (ML Kit)",
                                active = false,
                                accentColor = accentColor,
                                onClick = onPickWallpaper
                            )
                            WallpaperPreset.entries.forEach { preset ->
                                HubActionChip(
                                    label = preset.label,
                                    active = runtime.config.wallpaperPreset == preset,
                                    accentColor = accentColor,
                                    onClick = { stateMachine.updateConfig { it.copy(wallpaperPreset = preset) } }
                                )
                            }
                        }
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            LockMethod.entries.forEach { method ->
                                HubActionChip(
                                    label = method.label,
                                    active = runtime.config.lockMethod == method,
                                    accentColor = accentColor,
                                    onClick = { stateMachine.updateConfig { it.copy(lockMethod = method) } }
                                )
                            }
                        }
                    }
                }

                HubSection.SMOOTHNESS -> {
                    HubCard {
                        Text(
                            text = "Частота кадров, свет и экономия",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            TimeOfDayMood.entries.forEach { mood ->
                                HubActionChip(
                                    label = mood.label,
                                    active = runtime.config.mood == mood,
                                    accentColor = accentColor,
                                    onClick = { stateMachine.updateConfig { it.copy(mood = mood) } }
                                )
                            }
                        }
                        HubToggleRow(
                            title = "Эко-режим (отключить параллакс)",
                            subtitle = if (runtime.config.powerSaveMode) "Экономия батареи" else "Полные 60–120 FPS",
                            enabled = runtime.config.powerSaveMode,
                            accentColor = accentColor,
                            onClick = {
                                stateMachine.updateConfig { it.copy(powerSaveMode = !it.powerSaveMode) }
                            }
                        )
                        HubToggleRow(
                            title = "Спокойный свет / режим ночи",
                            subtitle = "Мягкие блики без ярких ореолов",
                            enabled = runtime.config.calmReadingLight,
                            accentColor = accentColor,
                            onClick = {
                                stateMachine.updateConfig { it.copy(calmReadingLight = !it.calmReadingLight) }
                            }
                        )
                        HubToggleRow(
                            title = "Пауза датчиков при выключении экрана",
                            subtitle = "Остановка тиков и гироскопа в фоне",
                            enabled = runtime.config.pauseOnScreenOff,
                            accentColor = accentColor,
                            onClick = {
                                stateMachine.updateConfig { it.copy(pauseOnScreenOff = !it.pauseOnScreenOff) }
                            }
                        )
                    }
                }

                HubSection.NOTIFICATIONS -> {
                    HubCard {
                        Text(
                            text = "Уведомления и медиа",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        HubToggleRow(
                            title = "Компактный мини-плеер",
                            subtitle = "Управление треком с экрана блокировки",
                            enabled = runtime.config.showMiniPlayer,
                            accentColor = accentColor,
                            onClick = {
                                stateMachine.updateConfig { it.copy(showMiniPlayer = !it.showMiniPlayer) }
                            }
                        )
                        HubToggleRow(
                            title = "Скрывать текст до разблокировки",
                            subtitle = "Защита личных сообщений",
                            enabled = runtime.config.hideNotificationText,
                            accentColor = accentColor,
                            onClick = {
                                stateMachine.updateConfig { it.copy(hideNotificationText = !it.hideNotificationText) }
                            }
                        )
                        HubToggleRow(
                            title = "Тихий режим (Не беспокоить)",
                            subtitle = "Сворачивать карточки в тихую плашку",
                            enabled = runtime.config.dndEnabled,
                            accentColor = accentColor,
                            onClick = {
                                stateMachine.updateConfig { it.copy(dndEnabled = !it.dndEnabled) }
                            }
                        )
                        Text(
                            text = "Показывать приложения",
                            color = Color.White.copy(alpha = 0.78f),
                            fontSize = 12.sp
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("Telegram", "Календарь").forEach { appName ->
                                val visible = appName !in runtime.config.hiddenNotifApps
                                HubActionChip(
                                    label = "$appName: ${if (visible) "Вкл" else "Скрыто"}",
                                    active = visible,
                                    accentColor = accentColor,
                                    onClick = { stateMachine.toggleNotifAppVisibility(appName) }
                                )
                            }
                        }
                    }
                }

                HubSection.SYSTEM_LAUNCHER -> {
                    HubCard {
                        Text(
                            text = "Разрешения, сервис и безопасный сброс",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        PermissionStatusRow(
                            title = "Поверх других окон",
                            subtitle = "SYSTEM_ALERT_WINDOW",
                            granted = systemStatus.overlayGranted,
                            accentColor = accentColor,
                            onFix = onFixOverlay
                        )
                        PermissionStatusRow(
                            title = "Доступ к уведомлениям",
                            subtitle = "NotificationListenerService",
                            granted = systemStatus.notificationAccessGranted,
                            accentColor = accentColor,
                            onFix = onFixNotifications
                        )
                        PermissionStatusRow(
                            title = "Без ограничений батареи",
                            subtitle = "IGNORE_BATTERY_OPTIMIZATIONS",
                            granted = systemStatus.batteryUnrestricted,
                            accentColor = accentColor,
                            onFix = onFixBattery
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            HubSecondaryButton(
                                label = "Безопасный сброс",
                                onClick = { stateMachine.safeResetToDefaults() },
                                modifier = Modifier.weight(1f)
                            )
                            HubPrimaryButton(
                                label = "Роль HOME (Лаунчер)",
                                accentColor = accentColor,
                                onClick = onRequestHomeRole,
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun OnboardingOverlay(
    runtime: LockscreenRuntimeState,
    systemStatus: SystemReadinessStatus,
    accentColor: Color,
    topPadding: Dp,
    bottomPadding: Dp,
    stateMachine: LockscreenStateMachine,
    onFixOverlay: () -> Unit,
    onFixNotifications: () -> Unit,
    onFixBattery: () -> Unit,
    onPickWallpaper: () -> Unit,
    modifier: Modifier = Modifier
) {
    var step by remember { mutableIntStateOf(1) }
    var wakeTested by remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xEE070A10))
            .padding(top = topPadding + 14.dp, bottom = bottomPadding + 14.dp, start = 16.dp, end = 16.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Color(0xFF11151E))
                .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(24.dp))
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Первый запуск · Шаг $step из 3",
                        color = accentColor,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )
                    Text(
                        text = when (step) {
                            1 -> "Стартовый стиль и обои"
                            2 -> "Ключевые разрешения"
                            else -> "Тест и проверка"
                        },
                        color = Color.White,
                        fontSize = 17.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
                Icon(
                    imageVector = Icons.Rounded.Close,
                    contentDescription = "Закрыть",
                    tint = Color.White.copy(alpha = 0.7f),
                    modifier = Modifier
                        .size(22.dp)
                        .clickable { stateMachine.closeOnboarding(false) }
                )
            }

            when (step) {
                1 -> {
                    Text(
                        text = "Выберите оформление часов и обои — их всегда можно поменять.",
                        color = Color.White.copy(alpha = 0.7f),
                        fontSize = 12.sp
                    )
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        QUICK_PRESETS.forEach { preset ->
                            HubActionChip(
                                label = preset.title,
                                active = runtime.config.clockMaterial == preset.material,
                                accentColor = accentColor,
                                onClick = {
                                    stateMachine.updateConfig {
                                        it.copy(
                                            clockMaterial = preset.material,
                                            clockFont = preset.font,
                                            mood = preset.mood,
                                            calmReadingLight = preset.calm
                                        )
                                    }
                                }
                            )
                        }
                    }
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        HubActionChip(
                            label = "Своё фото",
                            active = false,
                            accentColor = accentColor,
                            onClick = onPickWallpaper
                        )
                        WallpaperPreset.entries.forEach { wp ->
                            HubActionChip(
                                label = wp.label,
                                active = runtime.config.wallpaperPreset == wp,
                                accentColor = accentColor,
                                onClick = { stateMachine.updateConfig { it.copy(wallpaperPreset = wp) } }
                            )
                        }
                    }
                }
                2 -> {
                    PermissionStatusRow(
                        title = "Поверх других окон",
                        subtitle = "Чтобы экран появлялся при включении дисплея",
                        granted = systemStatus.overlayGranted,
                        accentColor = accentColor,
                        onFix = onFixOverlay
                    )
                    PermissionStatusRow(
                        title = "Доступ к уведомлениям",
                        subtitle = "Чтобы показывать сообщения и плеер",
                        granted = systemStatus.notificationAccessGranted,
                        accentColor = accentColor,
                        onFix = onFixNotifications
                    )
                    PermissionStatusRow(
                        title = "Без ограничений батареи",
                        subtitle = "Чтобы система не выключала экран в фоне",
                        granted = systemStatus.batteryUnrestricted,
                        accentColor = accentColor,
                        onFix = onFixBattery
                    )
                }
                else -> {
                    HubPrimaryButton(
                        label = "Проверить работу",
                        accentColor = accentColor,
                        onClick = {
                            wakeTested = true
                            stateMachine.wakeScreen()
                        }
                    )
                    if (wakeTested) {
                        Text(
                            text = "Пробуждение и анимация часов выполнены успешно.",
                            color = Color(0xFF4ADE80),
                            fontSize = 12.sp
                        )
                    }
                    if (systemStatus.missingCount > 0) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0x26F59E0B))
                                .border(1.dp, Color(0x66F59E0B), RoundedCornerShape(12.dp))
                                .padding(10.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Warning,
                                contentDescription = null,
                                tint = Color(0xFFFBBF24),
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = "Осталось незавершённых разрешений: ${systemStatus.missingCount}. Система может ограничивать фоновую работу.",
                                color = Color(0xFFFDE68A),
                                fontSize = 11.sp
                            )
                        }
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                HubSecondaryButton(
                    label = if (step == 1) "Позже" else "Назад",
                    onClick = {
                        if (step > 1) step -= 1 else stateMachine.closeOnboarding(false)
                    },
                    modifier = Modifier.weight(1f)
                )
                HubPrimaryButton(
                    label = if (step < 3) "Дальше" else "Готово",
                    accentColor = accentColor,
                    onClick = {
                        if (step < 3) {
                            step += 1
                        } else {
                            stateMachine.closeOnboarding(markCompleted = true)
                            stateMachine.openControlHub(HubSection.DASHBOARD)
                        }
                    },
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}

@Composable
private fun HubCard(content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(Color(0xFF11151E))
            .border(1.dp, Color.White.copy(alpha = 0.1f), RoundedCornerShape(18.dp))
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        content = content
    )
}

@Composable
private fun PermissionStatusRow(
    title: String,
    subtitle: String,
    granted: Boolean,
    accentColor: Color,
    onFix: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(Color(0xFF0A0D14))
            .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(12.dp))
            .padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
            Text(
                text = subtitle,
                color = Color.White.copy(alpha = 0.6f),
                fontSize = 11.sp
            )
        }
        Spacer(modifier = Modifier.width(8.dp))
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(8.dp))
                .background(if (granted) Color(0x264ADE80) else accentColor)
                .clickable(enabled = !granted) { onFix() }
                .padding(horizontal = 10.dp, vertical = 6.dp)
        ) {
            Text(
                text = if (granted) "Готово" else "Исправить",
                color = if (granted) Color(0xFF4ADE80) else Color.Black,
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun HubToggleRow(
    title: String,
    subtitle: String,
    enabled: Boolean,
    accentColor: Color,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(Color(0xFF0A0D14))
            .border(
                1.dp,
                if (enabled) accentColor.copy(alpha = 0.55f) else Color.White.copy(alpha = 0.08f),
                RoundedCornerShape(12.dp)
            )
            .clickable { onClick() }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(text = title, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Medium)
            Text(text = subtitle, color = Color.White.copy(alpha = 0.6f), fontSize = 11.sp)
        }
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = if (enabled) "Вкл" else "Выкл",
            color = if (enabled) accentColor else Color.White.copy(alpha = 0.5f),
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun HubActionChip(
    label: String,
    active: Boolean,
    accentColor: Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (active) Color.White else Color(0xFF0A0D14))
            .border(
                1.dp,
                if (active) accentColor else Color.White.copy(alpha = 0.12f),
                RoundedCornerShape(10.dp)
            )
            .clickable { onClick() }
            .padding(horizontal = 10.dp, vertical = 7.dp)
    ) {
        Text(
            text = label,
            color = if (active) Color.Black else Color.White.copy(alpha = 0.85f),
            fontSize = 11.sp,
            fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal
        )
    }
}

@Composable
private fun HubPrimaryButton(
    label: String,
    accentColor: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(accentColor)
            .clickable { onClick() }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            color = Color.Black,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun HubSecondaryButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(Color.White.copy(alpha = 0.08f))
            .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
            .clickable { onClick() }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            color = Color.White,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium
        )
    }
}
