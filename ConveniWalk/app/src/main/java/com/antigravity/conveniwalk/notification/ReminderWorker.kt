package com.antigravity.conveniwalk.notification

import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.hilt.work.HiltWorker
import androidx.work.*
import com.antigravity.conveniwalk.MainActivity
import com.antigravity.conveniwalk.data.dao.MealRecordDao
import dagger.assisted.Assisted
import dagger.assisted.AssistedInject
import java.time.LocalDate
import java.time.LocalTime
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.flow.first

@HiltWorker
class ReminderWorker @AssistedInject constructor(
    @Assisted ctx: Context,
    @Assisted params: WorkerParameters,
    private val mealDao: MealRecordDao
) : CoroutineWorker(ctx, params) {

    override suspend fun doWork(): Result {
        val today = LocalDate.now().toString()
        val meals = mealDao.getByDate(today).first()

        if (meals.size < 2) {
            sendNotification(meals.size)
            // 達成するまで30分ごとに再通知（夜10時まで）
            if (LocalTime.now().hour < 22) {
                scheduleNext(applicationContext)
            }
        }
        return Result.success()
    }

    private fun sendNotification(mealCount: Int) {
        val intent = Intent(applicationContext, MainActivity::class.java)
        val pi = PendingIntent.getActivity(applicationContext, 0, intent, PendingIntent.FLAG_IMMUTABLE)

        val msg = when (mealCount) {
            0 -> "今日はまだ1食も記録されていません。夜の暴発を防ごう！"
            1 -> "あと1食記録すれば達成！今のうちに記録しよう"
            else -> return
        }

        val notif = NotificationCompat.Builder(applicationContext, "meal_reminder")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("食事記録リマインダー")
            .setContentText(msg)
            .setStyle(NotificationCompat.BigTextStyle().bigText(msg))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pi)
            .setAutoCancel(true)
            .build()

        applicationContext.getSystemService(NotificationManager::class.java)
            .notify(1001, notif)
    }

    companion object {
        private const val WORK_NAME = "meal_reminder"

        fun schedule(context: Context) {
            val now = LocalTime.now()
            val target = LocalTime.of(20, 0) // 夜8時
            val delayMinutes = if (now.isBefore(target)) {
                now.until(target, java.time.temporal.ChronoUnit.MINUTES)
            } else {
                0L
            }

            val request = OneTimeWorkRequestBuilder<ReminderWorker>()
                .setInitialDelay(delayMinutes, TimeUnit.MINUTES)
                .build()

            WorkManager.getInstance(context)
                .enqueueUniqueWork(WORK_NAME, ExistingWorkPolicy.REPLACE, request)
        }

        private fun scheduleNext(context: Context) {
            val request = OneTimeWorkRequestBuilder<ReminderWorker>()
                .setInitialDelay(30, TimeUnit.MINUTES)
                .build()
            WorkManager.getInstance(context)
                .enqueueUniqueWork("${WORK_NAME}_retry", ExistingWorkPolicy.REPLACE, request)
        }
    }
}
