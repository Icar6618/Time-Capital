package app.timecapital.mobile;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Locale;

public class CapsuleWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "tc_widgets_data";
    private static final String KEY_CAP_TITLE = "cap_title";
    private static final String KEY_CAP_UNLOCK_AT = "cap_unlock_at";
    private static final String KEY_CAP_COUNT = "cap_count";

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        updateAll(context, mgr, ids);
    }

    public static void refresh(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, CapsuleWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            updateAll(context, mgr, ids);
        }
    }

    private static String formatRemaining(long diffMs) {
        if (diffMs <= 0) return "Готова до відкриття!";
        long totalSec = diffMs / 1000L;
        long days = totalSec / 86400L;
        long hours = (totalSec % 86400L) / 3600L;
        long mins = (totalSec % 3600L) / 60L;
        if (days > 0) {
            return String.format(Locale.US, "%dд %02dг %02dхв", days, hours, mins);
        }
        return String.format(Locale.US, "%02dг %02dхв", hours, mins);
    }

    private static void updateAll(Context context, AppWidgetManager mgr, int[] ids) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String title = prefs.getString(KEY_CAP_TITLE, "Немає активних капсул");
        long unlockAt = prefs.getLong(KEY_CAP_UNLOCK_AT, 0L);
        int lockedCount = prefs.getInt(KEY_CAP_COUNT, 0);

        long now = System.currentTimeMillis();
        long diffMs = unlockAt > 0 ? unlockAt - now : -1L;

        Intent intent = new Intent(context, MainActivity.class);
        intent.putExtra("screen", "capsule");
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
                context, 230, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_capsule);
            views.setTextViewText(R.id.widget_cap_title, title);
            views.setTextViewText(R.id.widget_cap_badge, lockedCount > 0 ? ("Капсул: " + lockedCount) : "Порожньо");

            if (unlockAt <= 0L) {
                views.setViewVisibility(R.id.widget_cap_chronometer, View.GONE);
                views.setViewVisibility(R.id.widget_cap_countdown, View.VISIBLE);
                views.setTextViewText(R.id.widget_cap_countdown, "Створити лист");
            } else if (diffMs > 0L && diffMs < 3600L * 1000L) {
                long targetElapsed = SystemClock.elapsedRealtime() + diffMs;
                views.setViewVisibility(R.id.widget_cap_countdown, View.GONE);
                views.setViewVisibility(R.id.widget_cap_chronometer, View.VISIBLE);
                views.setChronometer(R.id.widget_cap_chronometer, targetElapsed, null, true);
                views.setChronometerCountDown(R.id.widget_cap_chronometer, true);
            } else {
                views.setViewVisibility(R.id.widget_cap_chronometer, View.GONE);
                views.setViewVisibility(R.id.widget_cap_countdown, View.VISIBLE);
                views.setTextViewText(R.id.widget_cap_countdown, formatRemaining(diffMs));
            }

            views.setOnClickPendingIntent(R.id.widget_capsule_root, pi);
            mgr.updateAppWidget(id, views);
        }
    }
}
