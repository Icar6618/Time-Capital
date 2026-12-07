package app.timecapital.mobile;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.util.Calendar;

public class StreakWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "tc3_widget";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, StreakWidgetProvider.class));
        for (int id : ids) {
            updateSingleWidget(context, manager, id);
        }
    }

    private static void updateSingleWidget(Context context, AppWidgetManager manager, int widgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        int days = prefs.getInt("streakDays", 1);
        boolean isLit = prefs.getBoolean("isLit", true);
        boolean isFrozen = prefs.getBoolean("isFrozen", false);
        int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);

        String icon;
        String status;
        if (isFrozen) {
            icon = "❄️";
            status = "Заморожено";
        } else if (isLit) {
            icon = "🔥";
            status = "Вогник горить!";
        } else if (hour >= 21) {
            icon = "🚨";
            status = "Менше 3 год!";
        } else if (hour >= 18) {
            icon = "🌆";
            status = "Запали вогник";
        } else {
            icon = "✨";
            status = "1 дія на день";
        }

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_streak_2x2);
        views.setTextViewText(R.id.widget_icon, icon);
        views.setTextViewText(R.id.widget_days, days + " дн.");
        views.setTextViewText(R.id.widget_status, status);

        Intent launchIntent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        manager.updateAppWidget(widgetId, views);
    }
}
