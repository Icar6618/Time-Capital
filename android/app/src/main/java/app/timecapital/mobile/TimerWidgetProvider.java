package app.timecapital.mobile;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.view.View;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import java.util.Locale;

public class TimerWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_TOGGLE = "app.timecapital.mobile.WIDGET_TOGGLE";
    public static final String ACTION_RESET = "app.timecapital.mobile.WIDGET_RESET";
    public static final String ACTION_PRESET = "app.timecapital.mobile.WIDGET_PRESET";
    public static final String ACTION_FINISHED = "app.timecapital.mobile.WIDGET_FINISHED";
    public static final String ACTION_STOP_ALARM = "app.timecapital.mobile.WIDGET_STOP_ALARM";

    private static final String EXTRA_SECONDS = "extra_seconds";
    private static final String PREFS_NAME = "tc_timer_widget";
    private static final String KEY_DURATION_MS = "duration_ms";
    private static final String KEY_REMAINING_MS = "remaining_ms";
    private static final String KEY_END_ELAPSED = "end_elapsed";
    private static final String KEY_RUNNING = "is_running";
    private static final String KEY_RINGING = "is_ringing";
    private static final String KEY_PRESET_SEC = "preset_sec";

    private static final String CHANNEL_ID = "tc_timer_alarm";
    private static final int NOTIFICATION_ID = 4173;
    private static Ringtone activeRingtone = null;

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        updateAllWidgets(context, appWidgetManager, appWidgetIds);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        if (action == null) return;

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        long durationMs = prefs.getLong(KEY_DURATION_MS, 5 * 60 * 1000L);
        long remainingMs = prefs.getLong(KEY_REMAINING_MS, durationMs);
        long endElapsed = prefs.getLong(KEY_END_ELAPSED, 0L);
        boolean isRunning = prefs.getBoolean(KEY_RUNNING, false);

        if (ACTION_PRESET.equals(action)) {
            int sec = intent.getIntExtra(EXTRA_SECONDS, 300);
            stopAlarm(context);
            long newDur = sec * 1000L;
            long newEnd = SystemClock.elapsedRealtime() + newDur;
            prefs.edit()
                    .putInt(KEY_PRESET_SEC, sec)
                    .putLong(KEY_DURATION_MS, newDur)
                    .putLong(KEY_REMAINING_MS, newDur)
                    .putLong(KEY_END_ELAPSED, newEnd)
                    .putBoolean(KEY_RUNNING, true)
                    .putBoolean(KEY_RINGING, false)
                    .apply();
            scheduleFinishAlarm(context, newEnd);
            refreshAll(context);
        } else if (ACTION_TOGGLE.equals(action)) {
            boolean isRinging = prefs.getBoolean(KEY_RINGING, false);
            if (isRinging) {
                stopAlarm(context);
                prefs.edit()
                        .putBoolean(KEY_RINGING, false)
                        .putBoolean(KEY_RUNNING, false)
                        .putLong(KEY_REMAINING_MS, durationMs)
                        .apply();
            } else if (isRunning) {
                long left = Math.max(0L, endElapsed - SystemClock.elapsedRealtime());
                cancelFinishAlarm(context);
                prefs.edit()
                        .putBoolean(KEY_RUNNING, false)
                        .putLong(KEY_REMAINING_MS, left > 0 ? left : durationMs)
                        .apply();
            } else {
                long startFrom = remainingMs > 0 ? remainingMs : durationMs;
                long newEnd = SystemClock.elapsedRealtime() + startFrom;
                prefs.edit()
                        .putBoolean(KEY_RUNNING, true)
                        .putBoolean(KEY_RINGING, false)
                        .putLong(KEY_REMAINING_MS, startFrom)
                        .putLong(KEY_END_ELAPSED, newEnd)
                        .apply();
                scheduleFinishAlarm(context, newEnd);
            }
            refreshAll(context);
        } else if (ACTION_RESET.equals(action)) {
            cancelFinishAlarm(context);
            stopAlarm(context);
            prefs.edit()
                    .putBoolean(KEY_RUNNING, false)
                    .putBoolean(KEY_RINGING, false)
                    .putLong(KEY_REMAINING_MS, durationMs)
                    .putLong(KEY_END_ELAPSED, 0L)
                    .apply();
            refreshAll(context);
        } else if (ACTION_FINISHED.equals(action)) {
            if (isRunning) {
                prefs.edit()
                        .putBoolean(KEY_RUNNING, false)
                        .putBoolean(KEY_RINGING, true)
                        .putLong(KEY_REMAINING_MS, 0L)
                        .apply();
                startAlarm(context);
                refreshAll(context);
            }
        } else if (ACTION_STOP_ALARM.equals(action)) {
            stopAlarm(context);
            prefs.edit()
                    .putBoolean(KEY_RINGING, false)
                    .putBoolean(KEY_RUNNING, false)
                    .putLong(KEY_REMAINING_MS, durationMs)
                    .apply();
            refreshAll(context);
        }
    }

    private static void refreshAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        ComponentName comp = new ComponentName(context, TimerWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(comp);
        if (ids != null && ids.length > 0) {
            updateAllWidgets(context, mgr, ids);
        }
    }

    private static void updateAllWidgets(Context context, AppWidgetManager mgr, int[] appWidgetIds) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        long durationMs = prefs.getLong(KEY_DURATION_MS, 5 * 60 * 1000L);
        long remainingMs = prefs.getLong(KEY_REMAINING_MS, durationMs);
        long endElapsed = prefs.getLong(KEY_END_ELAPSED, 0L);
        boolean isRunning = prefs.getBoolean(KEY_RUNNING, false);
        boolean isRinging = prefs.getBoolean(KEY_RINGING, false);
        int presetSec = prefs.getInt(KEY_PRESET_SEC, 300);

        if (isRunning && endElapsed <= SystemClock.elapsedRealtime()) {
            isRunning = false;
            remainingMs = 0L;
        }

        for (int widgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_timer);

            // Header tap opens app directly on Timers tab
            Intent openIntent = new Intent(context, MainActivity.class);
            openIntent.putExtra("screen", "timers");
            openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent openPending = PendingIntent.getActivity(
                    context, 100, openIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_header_tap, openPending);

            // Preset chips highlight & clicks
            bindPreset(context, views, R.id.btn_preset_1, 60, presetSec == 60, 1);
            bindPreset(context, views, R.id.btn_preset_5, 300, presetSec == 300, 2);
            bindPreset(context, views, R.id.btn_preset_15, 900, presetSec == 900, 3);
            bindPreset(context, views, R.id.btn_preset_25, 1500, presetSec == 1500, 4);

            // Reset button
            Intent resetIntent = new Intent(context, TimerWidgetProvider.class);
            resetIntent.setAction(ACTION_RESET);
            views.setOnClickPendingIntent(R.id.btn_reset, PendingIntent.getBroadcast(
                    context, 10, resetIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            ));

            // Start / Pause / Dismiss button
            Intent toggleIntent = new Intent(context, TimerWidgetProvider.class);
            toggleIntent.setAction(ACTION_TOGGLE);
            views.setOnClickPendingIntent(R.id.btn_toggle, PendingIntent.getBroadcast(
                    context, 11, toggleIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            ));

            if (isRinging) {
                views.setViewVisibility(R.id.widget_chronometer, View.GONE);
                views.setViewVisibility(R.id.widget_time_text, View.VISIBLE);
                views.setTextViewText(R.id.widget_time_text, "00:00");
                views.setTextViewText(R.id.widget_status, "Час вийшов!");
                views.setTextViewText(R.id.btn_toggle, "Вимкнути");
            } else if (isRunning) {
                views.setViewVisibility(R.id.widget_time_text, View.GONE);
                views.setViewVisibility(R.id.widget_chronometer, View.VISIBLE);
                views.setChronometer(R.id.widget_chronometer, endElapsed, null, true);
                views.setChronometerCountDown(R.id.widget_chronometer, true);
                views.setTextViewText(R.id.widget_status, "Працює (" + (presetSec / 60) + " хв)");
                views.setTextViewText(R.id.btn_toggle, "⏸ Пауза");
            } else {
                views.setChronometer(R.id.widget_chronometer, SystemClock.elapsedRealtime(), null, false);
                views.setViewVisibility(R.id.widget_chronometer, View.GONE);
                views.setViewVisibility(R.id.widget_time_text, View.VISIBLE);
                views.setTextViewText(R.id.widget_time_text, formatMMSS(remainingMs));
                views.setTextViewText(R.id.widget_status, "Швидкий таймер");
                views.setTextViewText(R.id.btn_toggle, "▶ Старт");
            }

            mgr.updateAppWidget(widgetId, views);
        }
    }

    private static void bindPreset(
            Context context, RemoteViews views, int btnId, int seconds, boolean active, int reqCode
    ) {
        views.setInt(
                btnId,
                "setBackgroundResource",
                active ? R.drawable.widget_chip_active : R.drawable.widget_chip_bg
        );
        Intent intent = new Intent(context, TimerWidgetProvider.class);
        intent.setAction(ACTION_PRESET);
        intent.putExtra(EXTRA_SECONDS, seconds);
        views.setOnClickPendingIntent(
                btnId,
                PendingIntent.getBroadcast(
                        context,
                        reqCode,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                )
        );
    }

    private static String formatMMSS(long ms) {
        long totalSec = Math.max(0L, (ms + 500L) / 1000L);
        long mins = totalSec / 60L;
        long secs = totalSec % 60L;
        return String.format(Locale.US, "%02d:%02d", mins, secs);
    }

    private static void scheduleFinishAlarm(Context context, long triggerAtElapsed) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent intent = new Intent(context, TimerWidgetProvider.class);
        intent.setAction(ACTION_FINISHED);
        PendingIntent pi = PendingIntent.getBroadcast(
                context, 99, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAtElapsed, pi);
    }

    private static void cancelFinishAlarm(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent intent = new Intent(context, TimerWidgetProvider.class);
        intent.setAction(ACTION_FINISHED);
        PendingIntent pi = PendingIntent.getBroadcast(
                context, 99, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        am.cancel(pi);
    }

    private static Vibrator getVibrator(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vm != null ? vm.getDefaultVibrator() : null;
        }
        return (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
    }

    private static void startAlarm(Context context) {
        try {
            Vibrator v = getVibrator(context);
            if (v != null && v.hasVibrator()) {
                long[] pattern = new long[]{0, 420, 180, 420, 450};
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    AudioAttributes vibAttrs = new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build();
                    v.vibrate(VibrationEffect.createWaveform(pattern, 0), vibAttrs);
                } else {
                    v.vibrate(pattern, 0);
                }
            }
        } catch (Exception ignored) {
        }

        try {
            Uri alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (alarmUri == null) {
                alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            }
            if (activeRingtone != null && activeRingtone.isPlaying()) {
                activeRingtone.stop();
            }
            activeRingtone = RingtoneManager.getRingtone(context, alarmUri);
            if (activeRingtone != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    activeRingtone.setLooping(true);
                }
                activeRingtone.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
                activeRingtone.play();
            }
        } catch (Exception ignored) {
        }

        try {
            NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "Таймер TIME CAPITAL", NotificationManager.IMPORTANCE_HIGH
            );
            channel.enableVibration(true);
            nm.createNotificationChannel(channel);

            Intent stopIntent = new Intent(context, TimerWidgetProvider.class);
            stopIntent.setAction(ACTION_STOP_ALARM);
            PendingIntent stopPi = PendingIntent.getBroadcast(
                    context, 101, stopIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            Intent openIntent = new Intent(context, MainActivity.class);
            openIntent.putExtra("screen", "timers");
            PendingIntent openPi = PendingIntent.getActivity(
                    context, 102, openIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle("TIME CAPITAL — Таймер завершено")
                    .setContentText("Час вийшов! Натисніть, щоб вимкнути сигнал.")
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setCategory(NotificationCompat.CATEGORY_ALARM)
                    .setAutoCancel(true)
                    .setContentIntent(openPi)
                    .addAction(0, "Вимкнути", stopPi);

            nm.notify(NOTIFICATION_ID, builder.build());
        } catch (Exception ignored) {
        }
    }

    private static void stopAlarm(Context context) {
        try {
            Vibrator v = getVibrator(context);
            if (v != null) {
                v.cancel();
            }
        } catch (Exception ignored) {
        }
        try {
            if (activeRingtone != null && activeRingtone.isPlaying()) {
                activeRingtone.stop();
            }
            activeRingtone = null;
        } catch (Exception ignored) {
        }
        try {
            NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.cancel(NOTIFICATION_ID);
            }
        } catch (Exception ignored) {
        }
    }

    public static void syncExternalTimer(
            Context context,
            long durationMs,
            long remainingMs,
            boolean isRunning,
            boolean isRinging
    ) {
        try {
            long safeDuration = Math.max(1000L, durationMs);
            long safeRemaining = Math.max(0L, remainingMs);
            int presetSec = (int) Math.max(1L, Math.round(safeDuration / 1000.0));
            long endElapsed = isRunning ? (SystemClock.elapsedRealtime() + safeRemaining) : 0L;

            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                    .putInt(KEY_PRESET_SEC, presetSec)
                    .putLong(KEY_DURATION_MS, safeDuration)
                    .putLong(KEY_REMAINING_MS, safeRemaining)
                    .putLong(KEY_END_ELAPSED, endElapsed)
                    .putBoolean(KEY_RUNNING, isRunning)
                    .putBoolean(KEY_RINGING, isRinging)
                    .apply();

            if (!isRinging) {
                stopAlarm(context);
            }
            refreshAll(context);
        } catch (Exception ignored) {
        }
    }
}
