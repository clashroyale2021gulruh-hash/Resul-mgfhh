package com.aether.shell.security

import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import kotlin.math.hypot

object LockAuthGate {
    fun launchBiometricPrompt(
        activity: FragmentActivity,
        onAuthenticated: () -> Unit,
        onFallbackRequested: (String?) -> Unit
    ) {
        val manager = BiometricManager.from(activity)
        val canAuth = manager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG)
        if (canAuth != BiometricManager.BIOMETRIC_SUCCESS) {
            onFallbackRequested("Биометрия недоступна — используйте узор или PIN")
            return
        }

        val executor = ContextCompat.getMainExecutor(activity)
        val prompt = BiometricPrompt(
            activity,
            executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    onAuthenticated()
                }

                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    onFallbackRequested(errString.toString())
                }
            }
        )

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle("Разблокировка Aether Shell")
            .setSubtitle("Приложите палец или выберите резервный метод")
            .setNegativeButtonText("Узор / PIN")
            .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
            .build()

        prompt.authenticate(promptInfo)
    }
}

@Composable
fun PatternLockGrid(
    accentColor: Color,
    expectedPattern: List<Int> = listOf(0, 1, 2, 4, 6),
    onSuccess: () -> Unit,
    onError: (String) -> Unit
) {
    val selectedNodes = remember { mutableStateListOf<Int>() }
    var dragPosition by remember { mutableStateOf<Offset?>(null) }

    Canvas(
        modifier = Modifier
            .size(216.dp)
            .pointerInput(Unit) {
                fun nodeCenter(index: Int): Offset {
                    val col = index % 3
                    val row = index / 3
                    val step = size.width / 3f
                    return Offset(col * step + step / 2f, row * step + step / 2f)
                }

                fun hitNode(pos: Offset): Int? {
                    for (idx in 0 until 9) {
                        val center = nodeCenter(idx)
                        if (hypot(pos.x - center.x, pos.y - center.y) <= size.width / 7.5f) {
                            return idx
                        }
                    }
                    return null
                }

                detectDragGestures(
                    onDragStart = { offset ->
                        selectedNodes.clear()
                        dragPosition = offset
                        hitNode(offset)?.let { selectedNodes.add(it) }
                    },
                    onDrag = { change, _ ->
                        change.consume()
                        dragPosition = change.position
                        val hit = hitNode(change.position)
                        if (hit != null && !selectedNodes.contains(hit)) {
                            selectedNodes.add(hit)
                        }
                    },
                    onDragEnd = {
                        dragPosition = null
                        if (selectedNodes.toList() == expectedPattern) {
                            onSuccess()
                        } else {
                            onError("Неверный узор (Z-форма: верхний ряд → низ-лево)")
                        }
                        selectedNodes.clear()
                    },
                    onDragCancel = {
                        dragPosition = null
                        selectedNodes.clear()
                    }
                )
            }
    ) {
        val step = size.width / 3f
        fun centerOf(index: Int): Offset =
            Offset((index % 3) * step + step / 2f, (index / 3) * step + step / 2f)

        for (i in 0 until selectedNodes.size - 1) {
            drawLine(
                color = accentColor.copy(alpha = 0.85f),
                start = centerOf(selectedNodes[i]),
                end = centerOf(selectedNodes[i + 1]),
                strokeWidth = 6.dp.toPx(),
                cap = StrokeCap.Round
            )
        }
        val activeTip = dragPosition
        if (selectedNodes.isNotEmpty() && activeTip != null) {
            drawLine(
                color = accentColor.copy(alpha = 0.45f),
                start = centerOf(selectedNodes.last()),
                end = activeTip,
                strokeWidth = 4.dp.toPx(),
                cap = StrokeCap.Round
            )
        }

        for (idx in 0 until 9) {
            val center = centerOf(idx)
            val isActive = selectedNodes.contains(idx)
            drawCircle(
                color = if (isActive) accentColor.copy(alpha = 0.25f) else Color.White.copy(alpha = 0.1f),
                radius = if (isActive) 22.dp.toPx() else 16.dp.toPx(),
                center = center
            )
            drawCircle(
                color = if (isActive) accentColor else Color.White.copy(alpha = 0.72f),
                radius = if (isActive) 7.dp.toPx() else 5.dp.toPx(),
                center = center
            )
        }
    }
}

@Composable
fun PinUnlockPad(
    accentColor: Color,
    expectedPin: String = "2580",
    onSuccess: () -> Unit,
    onError: (String) -> Unit
) {
    var entered by remember { mutableStateOf("") }
    val rows = remember {
        listOf(
            listOf("1", "2", "3"),
            listOf("4", "5", "6"),
            listOf("7", "8", "9"),
            listOf("C", "0", "←")
        )
    }

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            repeat(4) { index ->
                val filled = index < entered.length
                Box(
                    modifier = Modifier
                        .size(12.dp)
                        .clip(CircleShape)
                        .background(if (filled) accentColor else Color.White.copy(alpha = 0.24f))
                )
            }
        }
        Spacer(modifier = Modifier.height(16.dp))
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            rows.forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    row.forEach { key ->
                        Box(
                            modifier = Modifier
                                .size(58.dp)
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color.White.copy(alpha = 0.1f))
                                .clickable {
                                    when (key) {
                                        "C" -> entered = ""
                                        "←" -> if (entered.isNotEmpty()) entered = entered.dropLast(1)
                                        else -> {
                                            if (entered.length < 4) {
                                                val next = entered + key
                                                entered = next
                                                if (next.length == 4) {
                                                    if (next == expectedPin) {
                                                        onSuccess()
                                                    } else {
                                                        onError("Неверный PIN (по умолчанию 2580)")
                                                        entered = ""
                                                    }
                                                }
                                            }
                                        }
                                    }
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = key,
                                color = Color.White,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }
                }
            }
        }
    }
}
