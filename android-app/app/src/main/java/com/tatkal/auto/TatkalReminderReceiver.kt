package com.tatkal.auto

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat

class TatkalReminderReceiver : BroadcastReceiver() {

    companion object {
        const val CHANNEL_ID = "tatkal_window_reminders"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_BODY = "extra_body"
        const val NOTIFICATION_ID = 9001
    }

    override fun onReceive(context: Context, intent: Intent) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Booking Window Reminders",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Alerts 3 minutes before General / AC Tatkal / SL Tatkal windows open."
            enableVibration(true)
        }
        manager.createNotificationChannel(channel)

        val title = intent.getStringExtra(EXTRA_TITLE) ?: "Tatkal Window Opening Soon"
        val body = intent.getStringExtra(EXTRA_BODY) ?: "Open TatkalAuto now to log in and keep your session ready."

        val openIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingOpen = PendingIntent.getActivity(
            context,
            NOTIFICATION_ID,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingOpen)
            .build()

        runCatching {
            manager.notify(NOTIFICATION_ID, notification)
        }
    }
}
