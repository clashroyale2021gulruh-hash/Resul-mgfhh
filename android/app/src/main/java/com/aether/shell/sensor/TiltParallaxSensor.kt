package com.aether.shell.sensor

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class TiltVector(
    val x: Float = 0f,
    val y: Float = 0f
)

class TiltParallaxSensor(context: Context) : SensorEventListener, DefaultLifecycleObserver {

    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    private val gravitySensor: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_GRAVITY)
    private val accelSensor: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

    private val _tilt = MutableStateFlow(TiltVector())
    val tilt: StateFlow<TiltVector> = _tilt.asStateFlow()

    private var smoothX = 0f
    private var smoothY = 0f
    private var lastFrameNs = 0L
    private var isStarted = false
    private var powerSaveEnabled = false

    fun setPowerSaveMode(enabled: Boolean) {
        if (powerSaveEnabled == enabled) return
        powerSaveEnabled = enabled
        if (enabled) {
            unregister()
            smoothX = 0f
            smoothY = 0f
            _tilt.value = TiltVector(0f, 0f)
        } else if (isStarted) {
            register()
        }
    }

    override fun onStart(owner: LifecycleOwner) {
        isStarted = true
        if (!powerSaveEnabled) register()
    }

    override fun onStop(owner: LifecycleOwner) {
        isStarted = false
        unregister()
    }

    private fun register() {
        val activeSensor = gravitySensor ?: accelSensor ?: return
        sensorManager.registerListener(this, activeSensor, SensorManager.SENSOR_DELAY_GAME)
    }

    private fun unregister() {
        sensorManager.unregisterListener(this)
    }

    override fun onSensorChanged(event: SensorEvent) {
        if (powerSaveEnabled) return
        val now = event.timestamp
        if (now - lastFrameNs < 16_666_667L) return
        lastFrameNs = now

        val targetX = (-event.values[0] / 4.5f).coerceIn(-1f, 1f)
        val targetY = ((event.values[1] - 5.2f) / 4.5f).coerceIn(-1f, 1f)

        smoothX += (targetX - smoothX) * 0.14f
        smoothY += (targetY - smoothY) * 0.14f

        val current = _tilt.value
        if (kotlin.math.abs(smoothX - current.x) < 0.008f && kotlin.math.abs(smoothY - current.y) < 0.008f) {
            return
        }
        _tilt.value = TiltVector(smoothX, smoothY)
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
}
