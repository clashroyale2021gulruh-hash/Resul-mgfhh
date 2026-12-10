package com.aether.shell.service

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.aether.shell.state.SmartNotification
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class AetherNotificationListener : NotificationListenerService() {

    override fun onListenerConnected() {
        super.onListenerConnected()
        publishActiveNotifications()
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        super.onNotificationPosted(sbn)
        publishActiveNotifications()
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification?) {
        super.onNotificationRemoved(sbn)
        publishActiveNotifications()
    }

    private fun publishActiveNotifications() {
        val list = runCatching {
            activeNotifications
                ?.filter { !it.isOngoing }
                ?.take(4)
                ?.map { sbn ->
                    val extras = sbn.notification.extras
                    val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
                    val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
                    SmartNotification(
                        id = sbn.key,
                        appName = sbn.packageName.substringAfterLast('.').replaceFirstChar { it.uppercase() },
                        title = title.ifBlank { "Уведомление" },
                        preview = text.ifBlank { "Новое событие" },
                        timeLabel = "Сейчас"
                    )
                }
                .orEmpty()
        }.getOrDefault(emptyList())

        _liveNotifications.value = list
    }

    companion object {
        private val _liveNotifications = MutableStateFlow<List<SmartNotification>>(emptyList())
        val liveNotifications: StateFlow<List<SmartNotification>> = _liveNotifications.asStateFlow()
    }
}
