package app.timecapital.mobile;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

public class TimerAlarmReceiver extends BroadcastReceiver {
    public static final String CHANNEL_ID = "tc_timer_silent_v1";
    public static final String RITUAL_CHANNEL_ID = "tc_ritual_silent_v1";
    public static final int NOTIFICATION_ID = 7071;

    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                if (ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
                    return;
                }
            }

            String title = intent != null ? intent.getStringExtra("title") : null;
            String body = intent != null ? intent.getStringExtra("body") : null;
            String targetScreen = intent != null ? intent.getStringExtra("screen") : null;
            boolean isRitual = intent != null && intent.getBooleanExtra("is_ritual", false);
            int notifId = intent != null ? intent.getIntExtra("notification_id", NOTIFICATION_ID) : NOTIFICATION_ID;

            if (title == null || title.trim().isEmpty()) {
                title = "TIME CAPITAL";
            }
            if (body == null || body.trim().isEmpty()) {
                body = "00:00";
            }

            NotificationManager nm =
                    (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            String channelId = isRitual ? RITUAL_CHANNEL_ID : CHANNEL_ID;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (isRitual) {
                    NotificationChannel ritualChannel = new NotificationChannel(
                            RITUAL_CHANNEL_ID,
                            "Smart Ritual Reminders (Quiet)",
                            NotificationManager.IMPORTANCE_DEFAULT
                    );
                    ritualChannel.setSound(null, null);
                    ritualChannel.enableVibration(true);
                    ritualChannel.setVibrationPattern(new long[]{0L, 110L});
                    nm.createNotificationChannel(ritualChannel);
                } else {
                    NotificationChannel channel = new NotificationChannel(
                            CHANNEL_ID,
                            "Timer Alerts (Silent)",
                            NotificationManager.IMPORTANCE_HIGH
                    );
                    channel.setSound(null, null);
                    channel.enableVibration(true);
                    channel.setVibrationPattern(new long[]{0L, 300L, 140L, 300L});
                    nm.createNotificationChannel(channel);
                }
            }

            Intent openIntent = new Intent(context, MainActivity.class);
            openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            if (targetScreen != null && !targetScreen.trim().isEmpty()) {
                openIntent.putExtra("screen", targetScreen.trim());
            }
            PendingIntent contentPi = PendingIntent.getActivity(
                    context,
                    notifId,
                    openIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setPriority(isRitual ? NotificationCompat.PRIORITY_DEFAULT : NotificationCompat.PRIORITY_HIGH)
                    .setSound(null)
                    .setVibrate(isRitual ? new long[]{0L, 110L} : new long[]{0L, 300L, 140L, 300L})
                    .setAutoCancel(true)
                    .setContentIntent(contentPi);

            nm.notify(notifId, builder.build());
        } catch (Exception ignored) {
        }
    }
}
