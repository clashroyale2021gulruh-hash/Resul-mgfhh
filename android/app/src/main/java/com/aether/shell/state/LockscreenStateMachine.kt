package com.aether.shell.state

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.util.Calendar

enum class ShellSurface {
    LOCKED,
    EDIT_MODE,
    UNLOCKING,
    HOME_PLACEHOLDER
}

enum class HubSection(val label: String) {
    DASHBOARD("Центр"),
    LOCKSCREEN("Экран"),
    SMOOTHNESS("Плавность"),
    NOTIFICATIONS("Уведомл."),
    SYSTEM_LAUNCHER("Система")
}

data class SystemReadinessStatus(
    val overlayGranted: Boolean = false,
    val notificationAccessGranted: Boolean = false,
    val batteryUnrestricted: Boolean = false,
    val isDefaultLauncher: Boolean = false
) {
    val missingCount: Int
        get() = listOf(overlayGranted, notificationAccessGranted, batteryUnrestricted).count { !it }
}

enum class LockMethod(val label: String) {
    NONE("Свайп"),
    BIOMETRIC("Отпечаток"),
    PATTERN("Узор"),
    PIN("PIN-код")
}

enum class DepthPlacement(val label: String) {
    BEHIND_SUBJECT("За объектом"),
    ABOVE_SUBJECT("Поверх")
}

enum class ClockMaterial(val label: String) {
    LIQUID_GLASS("Liquid Glass"),
    FROSTED_SATIN("Матовый сатин"),
    BRUSHED_CHROME("Жидкий металл"),
    GHOST_RIM("Контур-неон"),
    ADAPTIVE_TINT("Тон обоев")
}

enum class ClockFontFamily(val label: String) {
    CONDENSED("Condensed"),
    ROUNDED("Rounded"),
    NEO_GROTESK("Neo-Grotesk"),
    EDITORIAL_SERIF("Editorial"),
    TECH_MODULAR("Tech")
}

enum class TimeOfDayMood(val label: String) {
    AUTO("Авто"),
    MORNING("Утро"),
    DAY("День"),
    EVENING("Вечер"),
    NIGHT("Ночь")
}

enum class WallpaperPreset(val label: String) {
    OBSIDIAN_ARC("Обсидиан"),
    SOLAR_SILHOUETTE("Солнечный силуэт"),
    AURORA_MIST("Аврора"),
    CARBON_MONOLITH("Монолит")
}

enum class QuickActionId(val label: String) {
    FLASHLIGHT("Фонарик"),
    CAMERA("Камера"),
    TIMER("Таймер 5м"),
    MUTE("Без звука"),
    MUSIC("Музыка"),
    NOTES("Заметка")
}

data class WallpaperPalette(
    val accentHex: Long = 0xFFF59E0B,
    val clockTintHex: Long = 0xFFFFFFFF,
    val secondaryHex: Long = 0xFF38BDF8,
    val specularHex: Long = 0xFFFEF3C7
)

data class SmartNotification(
    val id: String,
    val appName: String,
    val title: String,
    val preview: String,
    val timeLabel: String
)

data class MiniTrack(
    val title: String,
    val artist: String,
    val durationLabel: String,
    val progress: Float
)

data class LockscreenConfig(
    val wallpaperPreset: WallpaperPreset = WallpaperPreset.OBSIDIAN_ARC,
    val clockMaterial: ClockMaterial = ClockMaterial.LIQUID_GLASS,
    val clockFont: ClockFontFamily = ClockFontFamily.NEO_GROTESK,
    val clockPlacement: DepthPlacement = DepthPlacement.BEHIND_SUBJECT,
    val clockStretchY: Float = 1.0f,
    val autoOcclusionGuard: Boolean = true,
    val autoPaletteEnabled: Boolean = true,
    val mood: TimeOfDayMood = TimeOfDayMood.AUTO,
    val lockMethod: LockMethod = LockMethod.PATTERN,
    val leftAction: QuickActionId = QuickActionId.FLASHLIGHT,
    val rightAction: QuickActionId = QuickActionId.CAMERA,
    val showMiniPlayer: Boolean = true,
    val hideNotificationText: Boolean = false,
    val dndEnabled: Boolean = false,
    val powerSaveMode: Boolean = false,
    val rimLightEnabled: Boolean = true,
    val calmReadingLight: Boolean = false,
    val clockOffsetYDp: Float = 0f,
    val lockscreenEnabled: Boolean = true,
    val pauseOnScreenOff: Boolean = true,
    val onboardingCompleted: Boolean = false,
    val hiddenNotifApps: Set<String> = emptySet()
)

data class LockscreenRuntimeState(
    val surface: ShellSurface = ShellSurface.LOCKED,
    val wakeTrigger: Int = 1,
    val dragProgress: Float = 0f,
    val swipeVelocityPxPerSec: Float = 0f,
    val showAuthChallenge: Boolean = false,
    val authError: String? = null,
    val showControlHub: Boolean = false,
    val showOnboarding: Boolean = false,
    val activeHubSection: HubSection = HubSection.DASHBOARD,
    val flashlightOn: Boolean = false,
    val timerRemainingSec: Int = 0,
    val isPlaying: Boolean = true,
    val trackIndex: Int = 0,
    val minuteOffset: Int = 0,
    val palette: WallpaperPalette = WallpaperPalette(),
    val notifications: List<SmartNotification> = DEFAULT_NOTIFICATIONS,
    val config: LockscreenConfig = LockscreenConfig()
) {
    fun resolvedMood(hourOfDay: Int = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)): TimeOfDayMood {
        if (config.mood != TimeOfDayMood.AUTO) return config.mood
        return when (hourOfDay) {
            in 5..10 -> TimeOfDayMood.MORNING
            in 11..16 -> TimeOfDayMood.DAY
            in 17..21 -> TimeOfDayMood.EVENING
            else -> TimeOfDayMood.NIGHT
        }
    }

    val currentTrack: MiniTrack
        get() = SAMPLE_TRACKS[trackIndex % SAMPLE_TRACKS.size]
}

private val DEFAULT_NOTIFICATIONS = listOf(
    SmartNotification(
        id = "n1",
        appName = "Telegram",
        title = "Алекс",
        preview = "Сбросил макет глубины и шрифты для теста",
        timeLabel = "2м"
    ),
    SmartNotification(
        id = "n2",
        appName = "Календарь",
        title = "Синхронизация",
        preview = "Через 20 минут · Рабочий звонок",
        timeLabel = "15м"
    )
)

private val SAMPLE_TRACKS = listOf(
    MiniTrack("Midnight Static", "Nils Frahm", "03:42", 0.56f),
    MiniTrack("Glass Horizon", "Kiasmos", "04:18", 0.31f),
    MiniTrack("Velvet Transit", "Rival Consoles", "05:05", 0.72f)
)

class LockscreenStateMachine {
    private val _state = MutableStateFlow(LockscreenRuntimeState())
    val state: StateFlow<LockscreenRuntimeState> = _state.asStateFlow()

    fun wakeScreen() {
        _state.update {
            it.copy(
                surface = ShellSurface.LOCKED,
                wakeTrigger = it.wakeTrigger + 1,
                dragProgress = 0f,
                swipeVelocityPxPerSec = 0f,
                showAuthChallenge = false,
                authError = null
            )
        }
    }

    fun openControlHub(section: HubSection = HubSection.DASHBOARD) {
        _state.update {
            it.copy(
                showControlHub = true,
                activeHubSection = section,
                showAuthChallenge = false
            )
        }
    }

    fun closeControlHub() {
        _state.update { it.copy(showControlHub = false) }
    }

    fun selectHubSection(section: HubSection) {
        _state.update { it.copy(activeHubSection = section) }
    }

    fun openOnboarding() {
        _state.update { it.copy(showOnboarding = true, showControlHub = false) }
    }

    fun closeOnboarding(markCompleted: Boolean = false) {
        _state.update { current ->
            current.copy(
                showOnboarding = false,
                config = if (markCompleted) current.config.copy(onboardingCompleted = true) else current.config
            )
        }
    }

    fun toggleNotifAppVisibility(appName: String) {
        _state.update { current ->
            val currentSet = current.config.hiddenNotifApps
            val nextSet = if (appName in currentSet) currentSet - appName else currentSet + appName
            current.copy(config = current.config.copy(hiddenNotifApps = nextSet))
        }
    }

    fun enterEditMode() {
        _state.update {
            it.copy(
                surface = ShellSurface.EDIT_MODE,
                dragProgress = 0f,
                showAuthChallenge = false,
                showControlHub = false,
                authError = null
            )
        }
    }

    fun exitEditMode() {
        _state.update { it.copy(surface = ShellSurface.LOCKED) }
    }

    fun updateConfig(transform: (LockscreenConfig) -> LockscreenConfig) {
        _state.update { current ->
            val next = transform(current.config)
            current.copy(
                config = next.copy(
                    clockStretchY = next.clockStretchY.coerceIn(0.85f, 1.45f)
                )
            )
        }
    }

    fun updatePalette(palette: WallpaperPalette) {
        _state.update { it.copy(palette = palette) }
    }

    fun updateNotifications(list: List<SmartNotification>) {
        _state.update { it.copy(notifications = if (list.isEmpty()) DEFAULT_NOTIFICATIONS else list) }
    }

    fun dismissNotification(id: String) {
        _state.update { current ->
            current.copy(notifications = current.notifications.filterNot { it.id == id })
        }
    }

    fun restoreSampleNotifications() {
        _state.update { it.copy(notifications = DEFAULT_NOTIFICATIONS) }
    }

    fun togglePlayPause() {
        _state.update { it.copy(isPlaying = !it.isPlaying) }
    }

    fun nextTrack() {
        _state.update { it.copy(trackIndex = (it.trackIndex + 1) % SAMPLE_TRACKS.size) }
    }

    fun prevTrack() {
        _state.update {
            it.copy(trackIndex = (it.trackIndex - 1 + SAMPLE_TRACKS.size) % SAMPLE_TRACKS.size)
        }
    }

    fun bumpPreviewMinute() {
        _state.update { it.copy(minuteOffset = it.minuteOffset + 1) }
    }

    fun setFlashlight(enabled: Boolean) {
        _state.update { it.copy(flashlightOn = enabled) }
    }

    fun toggleQuickTimer() {
        _state.update {
            it.copy(timerRemainingSec = if (it.timerRemainingSec > 0) 0 else 300)
        }
    }

    fun tickTimerSecond() {
        _state.update { current ->
            if (current.timerRemainingSec > 0) {
                current.copy(timerRemainingSec = current.timerRemainingSec - 1)
            } else {
                current
            }
        }
    }

    fun safeResetToDefaults() {
        _state.update { current ->
            current.copy(
                surface = ShellSurface.LOCKED,
                dragProgress = 0f,
                swipeVelocityPxPerSec = 0f,
                showAuthChallenge = false,
                authError = null,
                minuteOffset = 0,
                notifications = DEFAULT_NOTIFICATIONS,
                config = LockscreenConfig()
            )
        }
    }

    fun onSwipeProgress(progress: Float, velocityPxPerSec: Float) {
        _state.update {
            if (it.surface == ShellSurface.EDIT_MODE || it.surface == ShellSurface.HOME_PLACEHOLDER) {
                it
            } else {
                it.copy(
                    surface = ShellSurface.UNLOCKING,
                    dragProgress = progress.coerceIn(0f, 1f),
                    swipeVelocityPxPerSec = velocityPxPerSec
                )
            }
        }
    }

    fun settleUnlockGesture(velocityThreshold: Float = -1100f) {
        val current = _state.value
        val shouldCommit =
            current.dragProgress >= 0.42f ||
                (current.dragProgress >= 0.14f && current.swipeVelocityPxPerSec <= velocityThreshold)

        if (shouldCommit) {
            requestUnlock()
        } else {
            _state.update {
                it.copy(
                    surface = ShellSurface.LOCKED,
                    dragProgress = 0f,
                    swipeVelocityPxPerSec = 0f
                )
            }
        }
    }

    fun requestUnlock() {
        val current = _state.value
        if (current.config.lockMethod == LockMethod.NONE) {
            completeUnlock()
        } else {
            _state.update {
                it.copy(
                    surface = ShellSurface.UNLOCKING,
                    showAuthChallenge = true,
                    authError = null
                )
            }
        }
    }

    fun setAuthError(message: String?) {
        _state.update { it.copy(authError = message) }
    }

    fun cancelAuthChallenge() {
        _state.update {
            it.copy(
                surface = ShellSurface.LOCKED,
                dragProgress = 0f,
                showAuthChallenge = false,
                authError = null
            )
        }
    }

    fun completeUnlock() {
        _state.update {
            it.copy(
                surface = ShellSurface.HOME_PLACEHOLDER,
                dragProgress = 0f,
                swipeVelocityPxPerSec = 0f,
                showAuthChallenge = false,
                authError = null
            )
        }
    }

    fun relock() {
        wakeScreen()
    }
}
