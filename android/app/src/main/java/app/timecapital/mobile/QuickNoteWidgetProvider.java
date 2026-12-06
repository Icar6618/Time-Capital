package app.timecapital.mobile;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class QuickNoteWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "tc_widgets_data";
    private static final String KEY_NOTE_PREVIEW = "note_preview";
    private static final String KEY_NOTE_COUNT = "note_count";

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        updateAll(context, mgr, ids);
    }

    public static void refresh(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, QuickNoteWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            updateAll(context, mgr, ids);
        }
    }

    private static PendingIntent openAction(Context context, String actionName, int reqCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.putExtra("screen", actionName);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(
                context, reqCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static void updateAll(Context context, AppWidgetManager mgr, int[] ids) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String preview = prefs.getString(KEY_NOTE_PREVIEW, "Швидка фіксація думки, голосу або камери");
        int count = prefs.getInt(KEY_NOTE_COUNT, 0);

        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_quick_note);
            views.setTextViewText(R.id.widget_note_preview, preview);
            views.setTextViewText(R.id.widget_note_count, "Усього: " + count);

            views.setOnClickPendingIntent(R.id.widget_note_header, openAction(context, "notes", 210));
            views.setOnClickPendingIntent(R.id.widget_note_preview, openAction(context, "quick_note", 211));
            views.setOnClickPendingIntent(R.id.btn_note_text, openAction(context, "quick_note", 212));
            views.setOnClickPendingIntent(R.id.btn_note_voice, openAction(context, "voice", 213));
            views.setOnClickPendingIntent(R.id.btn_note_camera, openAction(context, "camera", 214));

            mgr.updateAppWidget(id, views);
        }
    }
}
