package com.aether.shell

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.hardware.camera2.CameraManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.SystemBarStyle
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.core.app.NotificationManagerCompat
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.aether.shell.depth.SubjectDepthExtractor
import com.aether.shell.depth.WallpaperLayers
import com.aether.shell.security.LockAuthGate
import com.aether.shell.sensor.TiltParallaxSensor
import com.aether.shell.service.AetherNotificationListener
import com.aether.shell.state.LockMethod
import com.aether.shell.state.LockscreenStateMachine
import com.aether.shell.state.SystemReadinessStatus
import com.aether.shell.ui.root.AetherShellRoot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainShellActivity : FragmentActivity() {

    private lateinit var tiltSensor: TiltParallaxSensor
    private val stateMachine = LockscreenStateMachine()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
        )

        tiltSensor = TiltParallaxSensor(applicationContext)
        lifecycle.addObserver(tiltSensor)

        setContent {
            val runtime by stateMachine.state.collectAsStateWithLifecycle()
            val tilt by tiltSensor.tilt.collectAsStateWithLifecycle()
            val liveNotifs by AetherNotificationListener.liveNotifications.collectAsStateWithLifecycle()
            val scope = rememberCoroutineScope()

            var customBitmap by remember { mutableStateOf<Bitmap?>(null) }
            var layers by remember { mutableStateOf<WallpaperLayers?>(null) }
            var systemStatus by remember { mutableStateOf(readSystemReadiness()) }

            val lifecycleOwner = LocalLifecycleOwner.current
            DisposableEffect(lifecycleOwner) {
                val observer = LifecycleEventObserver { _, event ->
                    if (event == Lifecycle.Event.ON_RESUME) {
                        systemStatus = readSystemReadiness()
                    }
                }
                lifecycleOwner.lifecycle.addObserver(observer)
                onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
            }

            LaunchedEffect(runtime.config.powerSaveMode) {
                tiltSensor.setPowerSaveMode(runtime.config.powerSaveMode)
            }

            LaunchedEffect(liveNotifs) {
                if (liveNotifs.isNotEmpty()) {
                    stateMachine.updateNotifications(liveNotifs)
                }
            }

            LaunchedEffect(runtime.timerRemainingSec) {
                if (runtime.timerRemainingSec > 0) {
                    delay(1000L)
                    stateMachine.tickTimerSecond()
                }
            }

            // Build preset wallpaper or process custom ML Kit segmented photo scaled to device screen
            val metrics = resources.displayMetrics
            val targetW = metrics.widthPixels.coerceIn(720, 1440)
            val targetH = metrics.heightPixels.coerceIn(1280, 2880)

            LaunchedEffect(runtime.config.wallpaperPreset, customBitmap) {
                val built = if (customBitmap != null) {
                    SubjectDepthExtractor.processCustomWallpaper(customBitmap!!, targetW, targetH)
                } else {
                    SubjectDepthExtractor.buildPresetWallpaper(runtime.config.wallpaperPreset)
                }
                layers = built
                if (runtime.config.autoPaletteEnabled) {
                    stateMachine.updatePalette(built.palette)
                }
            }

            // Auto-launch Android BiometricPrompt when auth gate opens in Biometric mode
            LaunchedEffect(runtime.showAuthChallenge, runtime.config.lockMethod) {
                if (runtime.showAuthChallenge && runtime.config.lockMethod == LockMethod.BIOMETRIC) {
                    LockAuthGate.launchBiometricPrompt(
                        activity = this@MainShellActivity,
                        onAuthenticated = { stateMachine.completeUnlock() },
                        onFallbackRequested = { msg -> stateMachine.setAuthError(msg) }
                    )
                }
            }

            val galleryPicker = rememberLauncherForActivityResult(
                contract = ActivityResultContracts.GetContent()
            ) { uri: Uri? ->
                if (uri != null) {
                    scope.launch {
                        val decoded = decodeUriBitmap(applicationContext, uri, targetW, targetH)
                        if (decoded != null) {
                            customBitmap = decoded
                        }
                    }
                }
            }

            AetherShellRoot(
                runtime = runtime,
                layers = layers,
                tilt = tilt,
                systemStatus = systemStatus,
                stateMachine = stateMachine,
                onPickWallpaper = { galleryPicker.launch("image/*") },
                onToggleFlashlight = { enable ->
                    toggleTorch(enable)
                    stateMachine.setFlashlight(enable)
                },
                onLaunchBiometric = {
                    LockAuthGate.launchBiometricPrompt(
                        activity = this@MainShellActivity,
                        onAuthenticated = { stateMachine.completeUnlock() },
                        onFallbackRequested = { msg -> stateMachine.setAuthError(msg) }
                    )
                },
                onFixOverlay = { openOverlaySettings() },
                onFixNotifications = { openNotificationListenerSettings() },
                onFixBattery = { openBatteryOptimizationSettings() },
                onRequestHomeRole = { requestHomeRole() }
            )
        }
    }

    private fun readSystemReadiness(): SystemReadinessStatus {
        val overlay = Settings.canDrawOverlays(this)
        val notif = NotificationManagerCompat.getEnabledListenerPackages(this).contains(packageName)
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        val battery = pm.isIgnoringBatteryOptimizations(packageName)
        val isHome = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            getSystemService(RoleManager::class.java)?.isRoleHeld(RoleManager.ROLE_HOME) == true
        } else {
            val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
            packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY)?.activityInfo?.packageName == packageName
        }
        return SystemReadinessStatus(
            overlayGranted = overlay,
            notificationAccessGranted = notif,
            batteryUnrestricted = battery,
            isDefaultLauncher = isHome
        )
    }

    private fun openOverlaySettings() {
        runCatching {
            startActivity(
                Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
            )
        }.onFailure { openAppDetails() }
    }

    private fun openNotificationListenerSettings() {
        runCatching {
            startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
        }.onFailure { openAppDetails() }
    }

    private fun openBatteryOptimizationSettings() {
        runCatching {
            startActivity(
                Intent(
                    Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:$packageName")
                )
            )
        }.onFailure {
            runCatching {
                startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
            }.onFailure { openAppDetails() }
        }
    }

    private fun requestHomeRole() {
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val roleManager = getSystemService(RoleManager::class.java)
                if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
                    startActivity(roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME))
                    return
                }
            }
            startActivity(Intent(Settings.ACTION_HOME_SETTINGS))
        }.onFailure { openAppDetails() }
    }

    private fun openAppDetails() {
        runCatching {
            startActivity(
                Intent(
                    Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:$packageName")
                )
            )
        }
    }

    private fun toggleTorch(enable: Boolean) {
        runCatching {
            val camManager = getSystemService(Context.CAMERA_SERVICE) as CameraManager
            val firstId = camManager.cameraIdList.firstOrNull() ?: return
            camManager.setTorchMode(firstId, enable)
        }
    }

    private suspend fun decodeUriBitmap(
        context: Context,
        uri: Uri,
        maxWidth: Int,
        maxHeight: Int
    ): Bitmap? = withContext(Dispatchers.IO) {
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val source = ImageDecoder.createSource(context.contentResolver, uri)
                ImageDecoder.decodeBitmap(source) { decoder, info, _ ->
                    val srcW = info.size.width.coerceAtLeast(1)
                    val srcH = info.size.height.coerceAtLeast(1)
                    if (srcW > maxWidth || srcH > maxHeight) {
                        val scale = minOf(maxWidth.toFloat() / srcW, maxHeight.toFloat() / srcH)
                        decoder.setTargetSize(
                            (srcW * scale).toInt().coerceAtLeast(1),
                            (srcH * scale).toInt().coerceAtLeast(1)
                        )
                    }
                    decoder.isMutableRequired = true
                    decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
                }
            } else {
                val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream, null, bounds)
                }
                var sample = 1
                while ((bounds.outWidth / sample) > maxWidth * 2 || (bounds.outHeight / sample) > maxHeight * 2) {
                    sample *= 2
                }
                val opts = BitmapFactory.Options().apply {
                    inSampleSize = sample
                    inPreferredConfig = Bitmap.Config.ARGB_8888
                }
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream, null, opts)
                }
            }
        }.getOrNull()
    }
}
