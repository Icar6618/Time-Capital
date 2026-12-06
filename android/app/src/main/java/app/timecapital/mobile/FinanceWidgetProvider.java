package app.timecapital.mobile;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class FinanceWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "tc_widgets_data";
    private static final String KEY_FIN_HOURLY = "fin_hourly";
    private static final String KEY_FIN_MONTHLY = "fin_monthly";
    private static final String KEY_FIN_ACTIVE = "fin_active";

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        updateAll(context, mgr, ids);
    }

    public static void refresh(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, FinanceWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            updateAll(context, mgr, ids);
        }
    }

    private static void updateAll(Context context, AppWidgetManager mgr, int[] ids) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String hourly = prefs.getString(KEY_FIN_HOURLY, "+$2.77 / год");
        String monthly = prefs.getString(KEY_FIN_MONTHLY, "+$443.45 / місяць");
        int activeCount = prefs.getInt(KEY_FIN_ACTIVE, 1);

        Intent intent = new Intent(context, MainActivity.class);
        intent.putExtra("screen", "stream");
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
                context, 220, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_finance);
            views.setTextViewText(R.id.widget_fin_hourly, hourly);
            views.setTextViewText(R.id.widget_fin_monthly, monthly);
            views.setTextViewText(R.id.widget_fin_streams, "Активні: " + activeCount);
            views.setOnClickPendingIntent(R.id.widget_finance_root, pi);
            mgr.updateAppWidget(id, views);
        }
    }
}
