package app.timecapital.mobile;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.database.Cursor;
import android.os.Environment;
import android.provider.ContactsContract;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.ViewGroup;
import org.json.JSONArray;
import org.json.JSONObject;
import androidx.core.content.FileProvider;
import android.net.Uri;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executor;

public class MainActivity extends BridgeActivity {

    private static final int REQ_MEDIA_PERMS = 2001;
    private static final int REQ_CONTACTS_PERM = 2002;
    private static final String WIDGET_PREFS = "tc_widgets_data";
    // Test Google AdMob Rewarded Ad Unit ID (replace with your production unit ID)
    private static final String REWARDED_AD_UNIT_ID = "ca-app-pub-3940256099942544/5224354917";
    private RewardedAd rewardedAd;
    private boolean isLoadingAd = false;
    private int safeTopDp = 0;
    private int safeBottomDp = 0;
    private int navBarBottomPx = 0;
    private String androidNavMode = "buttons";
    private volatile String pendingSharedNoteJson = null;

    private void applyWebViewNavInset() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            final WebView webView = getBridge().getWebView();
            final int targetBottom = Math.max(0, navBarBottomPx);
            webView.post(() -> {
                ViewGroup.LayoutParams lp = webView.getLayoutParams();
                if (lp instanceof ViewGroup.MarginLayoutParams) {
                    ViewGroup.MarginLayoutParams mlp = (ViewGroup.MarginLayoutParams) lp;
                    if (mlp.bottomMargin != targetBottom) {
                        mlp.bottomMargin = targetBottom;
                        webView.setLayoutParams(mlp);
                        webView.requestLayout();
                    }
                }
            });
        }
    }

    private void injectSafeAreaVars() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            final WebView webView = getBridge().getWebView();
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            final int top = Math.max(0, safeTopDp);
            final int bottom = Math.max(0, safeBottomDp);
            final String mode = androidNavMode;
            applyWebViewNavInset();
            webView.post(() -> webView.evaluateJavascript(
                    "document.documentElement.style.setProperty('--tc-safe-top','" + top + "px');"
                            + "document.documentElement.style.setProperty('--tc-safe-bottom','" + bottom + "px');"
                            + "document.documentElement.dataset.androidNavMode='" + mode + "';",
                    null
            ));
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(
                this,
                SystemBarStyle.dark(Color.TRANSPARENT),
                SystemBarStyle.dark(Color.TRANSPARENT)
        );
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
            getWindow().setAttributes(lp);
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            getWindow().setNavigationBarContrastEnforced(false);
            getWindow().setStatusBarContrastEnforced(false);
        }

        WindowInsetsControllerCompat insetsController =
                new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        insetsController.setAppearanceLightStatusBars(false);
        insetsController.setAppearanceLightNavigationBars(false);

        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(Color.parseColor("#080312"));
            content.setPadding(0, 0, 0, 0);
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                        WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                Insets navBars = windowInsets.getInsets(WindowInsetsCompat.Type.navigationBars());
                int navModeInt = 0;
                try {
                    navModeInt = Settings.Secure.getInt(getContentResolver(), "navigation_mode", 0);
                } catch (Exception ignored) {
                }
                boolean isGestureNav = (navModeInt == 2);
                androidNavMode = isGestureNav ? "gestures" : "buttons";

                int bottomPx = Math.max(navBars.bottom, bars.bottom);
                if (bottomPx == 0 && !isGestureNav) {
                    int resId = getResources().getIdentifier("navigation_bar_height", "dimen", "android");
                    if (resId > 0) {
                        bottomPx = getResources().getDimensionPixelSize(resId);
                    }
                }
                navBarBottomPx = bottomPx;
                v.setPadding(0, 0, 0, 0);

                float density = getResources().getDisplayMetrics().density;
                safeTopDp = Math.round(bars.top / Math.max(1f, density));
                safeBottomDp = 0;
                injectSafeAreaVars();
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().postDelayed(this::injectSafeAreaVars, 500);
                }
                return windowInsets;
            });
            ViewCompat.requestApplyInsets(content);
        }

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    WebView wv = getBridge().getWebView();
                    wv.post(() -> wv.evaluateJavascript(
                            "window.dispatchEvent(new CustomEvent('tc-hardware-back'));",
                            null
                    ));
                } else {
                    moveTaskToBack(true);
                }
            }
        });

        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView wv = getBridge().getWebView();
            wv.getSettings().setMediaPlaybackRequiresUserGesture(false);
            wv.setVerticalScrollBarEnabled(false);
            wv.setHorizontalScrollBarEnabled(false);
            wv.setScrollbarFadingEnabled(true);
            wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
            wv.setHapticFeedbackEnabled(true);
            wv.setSoundEffectsEnabled(false);
            wv.addJavascriptInterface(new TimeCapitalBridge(), "TimeCapitalBridge");
            wv.postDelayed(this::injectSafeAreaVars, 600);
        }

        new Thread(() -> MobileAds.initialize(
                MainActivity.this,
                initializationStatus -> runOnUiThread(MainActivity.this::loadRewardedAd)
        )).start();

        requestMediaAndNotificationPermissions();
        handleLaunchIntent(getIntent());
    }

    private void loadRewardedAd() {
        if (rewardedAd != null || isLoadingAd) {
            return;
        }
        isLoadingAd = true;
        RewardedAd.load(
                this,
                REWARDED_AD_UNIT_ID,
                new AdRequest.Builder().build(),
                new RewardedAdLoadCallback() {
                    @Override
                    public void onAdLoaded(@NonNull RewardedAd ad) {
                        rewardedAd = ad;
                        isLoadingAd = false;
                    }

                    @Override
                    public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                        rewardedAd = null;
                        isLoadingAd = false;
                    }
                }
        );
    }

    private void dispatchAdResult(String status) {
        if (getBridge() != null && getBridge().getWebView() != null) {
            final WebView wv = getBridge().getWebView();
            final String safeStatus = status.replace("'", "");
            wv.post(() -> wv.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('tc-ad-result',{detail:'" + safeStatus + "'}));",
                    null
            ));
        }
    }

    private void showRewardedAdInternal() {
        if (rewardedAd == null) {
            dispatchAdResult("unavailable");
            loadRewardedAd();
            return;
        }
        final boolean[] earned = { false };
        RewardedAd adToShow = rewardedAd;
        adToShow.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                rewardedAd = null;
                dispatchAdResult(earned[0] ? "rewarded" : "dismissed");
                loadRewardedAd();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                rewardedAd = null;
                dispatchAdResult("failed");
                loadRewardedAd();
            }
        });
        adToShow.show(this, rewardItem -> earned[0] = true);
    }

    @Override
    public void onResume() {
        super.onResume();
        injectSafeAreaVars();
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().postDelayed(this::injectSafeAreaVars, 350);
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleLaunchIntent(intent);
    }

    private void handleLaunchIntent(Intent intent) {
        if (intent == null) return;

        // Handle Android Share Target ("Поділитись у TIME CAPITAL") for notes/tasks
        if (Intent.ACTION_SEND.equals(intent.getAction()) && "text/plain".equals(intent.getType())) {
            String sharedText = intent.getStringExtra(Intent.EXTRA_TEXT);
            String sharedSubject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            if (sharedText != null && !sharedText.trim().isEmpty()) {
                try {
                    JSONObject payload = new JSONObject();
                    payload.put("title", sharedSubject != null ? sharedSubject.trim() : "");
                    payload.put("text", sharedText.trim());
                    final String jsonStr = payload.toString();
                    pendingSharedNoteJson = jsonStr;
                    if (getBridge() != null && getBridge().getWebView() != null) {
                        WebView wv = getBridge().getWebView();
                        String quoted = JSONObject.quote(jsonStr);
                        wv.postDelayed(() -> wv.evaluateJavascript(
                                "window.dispatchEvent(new CustomEvent('tc-shared-note', { detail: JSON.parse(" + quoted + ") }));",
                                null
                        ), 450);
                    }
                } catch (Exception ignored) {
                }
            }
            return;
        }

        String screen = intent.getStringExtra("screen");
        if (screen == null || screen.isEmpty()) return;

        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView wv = getBridge().getWebView();
            String safeScreen = screen.replace("'", "");
            wv.postDelayed(() -> wv.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('tc-open-screen', { detail: '" + safeScreen + "' }));",
                    null
            ), 380);
        }
    }

    private void requestMediaAndNotificationPermissions() {
        List<String> needed = new ArrayList<>();
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.CAMERA);
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.RECORD_AUDIO);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.POST_NOTIFICATIONS);
            }
        }
        if (!needed.isEmpty()) {
            ActivityCompat.requestPermissions(this, needed.toArray(new String[0]), REQ_MEDIA_PERMS);
        }
    }

    private Vibrator getAppVibrator() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vm != null ? vm.getDefaultVibrator() : null;
        }
        return (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
    }

    private void dispatchBiometricResult(String status) {
        if (getBridge() != null && getBridge().getWebView() != null) {
            final WebView wv = getBridge().getWebView();
            final String safeStatus = status.replace("'", "");
            wv.post(() -> wv.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('tc-biometric-result', { detail: '" + safeStatus + "' }));",
                    null
            ));
        }
    }

    public class TimeCapitalBridge {
        @JavascriptInterface
        public boolean isAndroidApp() {
            return true;
        }

        @JavascriptInterface
        public String consumePendingSharedNote() {
            String data = pendingSharedNoteJson;
            pendingSharedNoteJson = null;
            return data != null ? data : "";
        }

        @JavascriptInterface
        public boolean isBiometricAvailable() {
            try {
                BiometricManager bm = BiometricManager.from(MainActivity.this);
                int res = bm.canAuthenticate(
                        BiometricManager.Authenticators.BIOMETRIC_STRONG
                                | BiometricManager.Authenticators.BIOMETRIC_WEAK
                );
                return res == BiometricManager.BIOMETRIC_SUCCESS;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void authenticateBiometric(String title, String subtitle, String negativeText) {
            runOnUiThread(() -> {
                try {
                    if (!isBiometricAvailable()) {
                        dispatchBiometricResult("unavailable");
                        return;
                    }
                    Executor executor = ContextCompat.getMainExecutor(MainActivity.this);
                    BiometricPrompt prompt = new BiometricPrompt(
                            MainActivity.this,
                            executor,
                            new BiometricPrompt.AuthenticationCallback() {
                                @Override
                                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                                    super.onAuthenticationSucceeded(result);
                                    dispatchBiometricResult("success");
                                }

                                @Override
                                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                                    super.onAuthenticationError(errorCode, errString);
                                    if (errorCode == BiometricPrompt.ERROR_NEGATIVE_BUTTON
                                            || errorCode == BiometricPrompt.ERROR_USER_CANCELED
                                            || errorCode == BiometricPrompt.ERROR_CANCELED) {
                                        dispatchBiometricResult("cancelled");
                                    } else {
                                        dispatchBiometricResult("error");
                                    }
                                }

                                @Override
                                public void onAuthenticationFailed() {
                                    super.onAuthenticationFailed();
                                }
                            }
                    );
                    BiometricPrompt.PromptInfo promptInfo = new BiometricPrompt.PromptInfo.Builder()
                            .setTitle(title != null && !title.isEmpty() ? title : "TIME CAPITAL")
                            .setSubtitle(subtitle != null ? subtitle : "")
                            .setNegativeButtonText(
                                    negativeText != null && !negativeText.isEmpty() ? negativeText : "PIN"
                            )
                            .setAllowedAuthenticators(
                                    BiometricManager.Authenticators.BIOMETRIC_STRONG
                                            | BiometricManager.Authenticators.BIOMETRIC_WEAK
                            )
                            .build();
                    prompt.authenticate(promptInfo);
                } catch (Exception e) {
                    dispatchBiometricResult("error");
                }
            });
        }

        @JavascriptInterface
        public int getSafeTopDp() {
            return Math.max(0, safeTopDp);
        }

        @JavascriptInterface
        public int getSafeBottomDp() {
            return Math.max(0, safeBottomDp);
        }

        @JavascriptInterface
        public void minimizeApp() {
            runOnUiThread(() -> moveTaskToBack(true));
        }

        @JavascriptInterface
        public boolean hasRewardedAds() {
            return true;
        }

        @JavascriptInterface
        public boolean isRewardedAdReady() {
            return rewardedAd != null;
        }

        @JavascriptInterface
        public void showRewardedAd() {
            runOnUiThread(MainActivity.this::showRewardedAdInternal);
        }

        @JavascriptInterface
        public void vibrateClick() {
            vibrateMode("crisp");
        }

        @JavascriptInterface
        public boolean hasVibrationSupport() {
            Vibrator v = getAppVibrator();
            return v != null && v.hasVibrator();
        }

        @JavascriptInterface
        public void vibrateMode(String style) {
            runOnUiThread(() -> {
                try {
                    Vibrator v = getAppVibrator();
                    if (v != null && v.hasVibrator()) {
                        VibrationEffect effect;
                        if ("soft".equals(style)) {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                effect = VibrationEffect.createOneShot(20, 150);
                            } else {
                                v.vibrate(20);
                                return;
                            }
                        } else if ("double".equals(style)) {
                            long[] pattern = new long[]{0, 24, 34, 32};
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                if (v.hasAmplitudeControl()) {
                                    effect = VibrationEffect.createWaveform(pattern, new int[]{0, 200, 0, 255}, -1);
                                } else {
                                    effect = VibrationEffect.createWaveform(pattern, -1);
                                }
                            } else {
                                v.vibrate(pattern, -1);
                                return;
                            }
                        } else if ("heartbeat".equals(style)) {
                            long[] pattern = new long[]{0, 18, 40, 45};
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                if (v.hasAmplitudeControl()) {
                                    effect = VibrationEffect.createWaveform(pattern, new int[]{0, 175, 0, 255}, -1);
                                } else {
                                    effect = VibrationEffect.createWaveform(pattern, -1);
                                }
                            } else {
                                v.vibrate(pattern, -1);
                                return;
                            }
                        } else if ("mechanical".equals(style)) {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                effect = VibrationEffect.createOneShot(42, 255);
                            } else {
                                v.vibrate(42);
                                return;
                            }
                        } else {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                effect = VibrationEffect.createOneShot(30, 230);
                            } else {
                                v.vibrate(30);
                                return;
                            }
                        }

                        // USAGE_MEDIA ensures tactile feedback works even if OS "Touch feedback" toggle is off
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                            VibrationAttributes vAttrs = new VibrationAttributes.Builder()
                                    .setUsage(VibrationAttributes.USAGE_MEDIA)
                                    .build();
                            v.vibrate(effect, vAttrs);
                        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            AudioAttributes aAttrs = new AudioAttributes.Builder()
                                    .setUsage(AudioAttributes.USAGE_MEDIA)
                                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                    .build();
                            v.vibrate(effect, aAttrs);
                        }
                        return;
                    }
                } catch (Exception ignored) {
                }

                // Fallback via WebView view-level haptic feedback
                try {
                    if (getBridge() != null && getBridge().getWebView() != null) {
                        getBridge().getWebView().performHapticFeedback(
                                HapticFeedbackConstants.KEYBOARD_TAP,
                                HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING | HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING
                        );
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void vibrateAlarm() {
            try {
                Vibrator v = getAppVibrator();
                if (v == null || !v.hasVibrator()) return;
                long[] pattern = new long[]{0, 420, 140, 420};
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    AudioAttributes attrs = new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build();
                    if (v.hasAmplitudeControl()) {
                        int[] amps = new int[]{0, 255, 0, 255};
                        v.vibrate(VibrationEffect.createWaveform(pattern, amps, -1), attrs);
                    } else {
                        v.vibrate(VibrationEffect.createWaveform(pattern, -1), attrs);
                    }
                } else {
                    v.vibrate(pattern, -1);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void playAlarmBeep() {
            try {
                ToneGenerator tg = new ToneGenerator(AudioManager.STREAM_ALARM, 100);
                tg.startTone(ToneGenerator.TONE_PROP_BEEP2, 420);
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().postDelayed(tg::release, 550);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void stopVibration() {
            try {
                Vibrator v = getAppVibrator();
                if (v != null) {
                    v.cancel();
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public boolean hasCameraPermission() {
            return ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA)
                    == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public boolean hasAudioPermission() {
            return ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                    == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public void requestMediaPermissions() {
            runOnUiThread(MainActivity.this::requestMediaAndNotificationPermissions);
        }

        @JavascriptInterface
        public boolean setAppIcon(String iconKey) {
            try {
                String targetSuffix;
                switch (iconKey != null ? iconKey : "default") {
                    case "day_8":
                        targetSuffix = ".LauncherDay8";
                        break;
                    case "day_16":
                        targetSuffix = ".LauncherDay16";
                        break;
                    case "day_70":
                        targetSuffix = ".LauncherDay70";
                        break;
                    case "day_120":
                        targetSuffix = ".LauncherDay120";
                        break;
                    case "day_150":
                        targetSuffix = ".LauncherDay150";
                        break;
                    case "day_200":
                        targetSuffix = ".LauncherDay200";
                        break;
                    default:
                        targetSuffix = ".LauncherDefault";
                        break;
                }
                String[] allAliases = new String[] {
                        ".LauncherDefault",
                        ".LauncherDay8",
                        ".LauncherDay16",
                        ".LauncherDay70",
                        ".LauncherDay120",
                        ".LauncherDay150",
                        ".LauncherDay200"
                };
                PackageManager pm = getPackageManager();
                String pkg = getPackageName();
                for (String alias : allAliases) {
                    ComponentName cn = new ComponentName(pkg, pkg + alias);
                    int desired = alias.equals(targetSuffix)
                            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                            : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
                    if (pm.getComponentEnabledSetting(cn) != desired) {
                        pm.setComponentEnabledSetting(cn, desired, PackageManager.DONT_KILL_APP);
                    }
                }
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean pinTimerWidget() {
            return pinWidgetByType("timer");
        }

        @JavascriptInterface
        public boolean pinWidgetByType(String type) {
            AppWidgetManager appWidgetManager = getSystemService(AppWidgetManager.class);
            if (appWidgetManager == null || !appWidgetManager.isRequestPinAppWidgetSupported()) {
                return false;
            }
            Class<?> targetClass = TimerWidgetProvider.class;
            int reqCode = 202;
            if ("note".equals(type)) {
                targetClass = QuickNoteWidgetProvider.class;
                reqCode = 203;
            } else if ("finance".equals(type)) {
                targetClass = FinanceWidgetProvider.class;
                reqCode = 204;
            } else if ("capsule".equals(type)) {
                targetClass = CapsuleWidgetProvider.class;
                reqCode = 205;
            }
            ComponentName provider = new ComponentName(MainActivity.this, targetClass);
            Intent callbackIntent = new Intent(MainActivity.this, targetClass);
            PendingIntent successCallback = PendingIntent.getBroadcast(
                    MainActivity.this,
                    reqCode,
                    callbackIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            appWidgetManager.requestPinAppWidget(provider, null, successCallback);
            return true;
        }

        @JavascriptInterface
        public void updateStreakWidget(int days, boolean isLit, boolean isFrozen) {
            SharedPreferences prefs = getSharedPreferences(StreakWidgetProvider.PREFS_NAME, MODE_PRIVATE);
            prefs.edit()
                    .putInt("streakDays", days)
                    .putBoolean("isLit", isLit)
                    .putBoolean("isFrozen", isFrozen)
                    .apply();
            StreakWidgetProvider.updateAllWidgets(MainActivity.this);
        }

        @JavascriptInterface
        public void syncQuickNoteWidget(String preview, int totalCount) {
            SharedPreferences prefs = getSharedPreferences(WIDGET_PREFS, MODE_PRIVATE);
            prefs.edit()
                    .putString("note_preview", preview != null ? preview : "")
                    .putInt("note_count", totalCount)
                    .apply();
            QuickNoteWidgetProvider.refresh(MainActivity.this);
        }

        @JavascriptInterface
        public void syncFinanceWidget(String hourlyText, String monthlyText, int activeCount) {
            SharedPreferences prefs = getSharedPreferences(WIDGET_PREFS, MODE_PRIVATE);
            prefs.edit()
                    .putString("fin_hourly", hourlyText != null ? hourlyText : "+$0 / год")
                    .putString("fin_monthly", monthlyText != null ? monthlyText : "+$0 / місяць")
                    .putInt("fin_active", activeCount)
                    .apply();
            FinanceWidgetProvider.refresh(MainActivity.this);
        }

        @JavascriptInterface
        public void syncCapsuleWidget(String title, long unlockAtMs, int lockedCount) {
            SharedPreferences prefs = getSharedPreferences(WIDGET_PREFS, MODE_PRIVATE);
            prefs.edit()
                    .putString("cap_title", title != null ? title : "Немає активних капсул")
                    .putLong("cap_unlock_at", unlockAtMs)
                    .putInt("cap_count", lockedCount)
                    .apply();
            CapsuleWidgetProvider.refresh(MainActivity.this);
        }

        @JavascriptInterface
        public void scheduleTimerNotification(long targetEndMs, String title, String body) {
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                if (am == null || targetEndMs <= System.currentTimeMillis()) return;
                Intent intent = new Intent(MainActivity.this, TimerAlarmReceiver.class);
                intent.putExtra("title", title != null ? title : "TIME CAPITAL");
                intent.putExtra("body", body != null ? body : "00:00");
                PendingIntent pi = PendingIntent.getBroadcast(
                        MainActivity.this,
                        TimerAlarmReceiver.NOTIFICATION_ID,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (am.canScheduleExactAlarms()) {
                        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, targetEndMs, pi);
                    } else {
                        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, targetEndMs, pi);
                    }
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, targetEndMs, pi);
                } else {
                    am.setExact(AlarmManager.RTC_WAKEUP, targetEndMs, pi);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void cancelTimerNotification() {
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                Intent intent = new Intent(MainActivity.this, TimerAlarmReceiver.class);
                PendingIntent pi = PendingIntent.getBroadcast(
                        MainActivity.this,
                        TimerAlarmReceiver.NOTIFICATION_ID,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                if (am != null && pi != null) {
                    am.cancel(pi);
                }
                NotificationManager nm =
                        (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    nm.cancel(TimerAlarmReceiver.NOTIFICATION_ID);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void syncTimerWidget(long durationMs, long remainingMs, boolean isRunning, boolean isRinging) {
            TimerWidgetProvider.syncExternalTimer(
                    MainActivity.this,
                    durationMs,
                    remainingMs,
                    isRunning,
                    isRinging
            );
        }

        @JavascriptInterface
        public void scheduleLocalReminder(
                int reminderId,
                long triggerAtMs,
                String title,
                String body,
                String targetScreen
        ) {
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                if (am == null || triggerAtMs <= System.currentTimeMillis()) return;
                Intent intent = new Intent(MainActivity.this, TimerAlarmReceiver.class);
                intent.putExtra("notification_id", reminderId);
                intent.putExtra("is_ritual", true);
                intent.putExtra("title", title != null ? title : "TIME CAPITAL");
                intent.putExtra("body", body != null ? body : "");
                if (targetScreen != null && !targetScreen.isEmpty()) {
                    intent.putExtra("screen", targetScreen);
                }
                PendingIntent pi = PendingIntent.getBroadcast(
                        MainActivity.this,
                        reminderId,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (am.canScheduleExactAlarms()) {
                        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
                    } else {
                        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
                    }
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
                } else {
                    am.setExact(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.POST_NOTIFICATIONS)
                            != PackageManager.PERMISSION_GRANTED) {
                        ActivityCompat.requestPermissions(
                                MainActivity.this,
                                new String[]{Manifest.permission.POST_NOTIFICATIONS},
                                REQ_MEDIA_PERMS
                        );
                    }
                }
            });
        }

        @JavascriptInterface
        public void cancelLocalReminder(int reminderId) {
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                Intent intent = new Intent(MainActivity.this, TimerAlarmReceiver.class);
                PendingIntent pi = PendingIntent.getBroadcast(
                        MainActivity.this,
                        reminderId,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                if (am != null && pi != null) {
                    am.cancel(pi);
                }
                NotificationManager nm =
                        (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    nm.cancel(reminderId);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public boolean saveBackupToDownloads(String fileName, String contentUtf8) {
            try {
                if (fileName == null || contentUtf8 == null) return false;
                String safeName = fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
                if (safeName.isEmpty()) safeName = "time-capital-auto.tcbackup";
                byte[] bytes = contentUtf8.getBytes(StandardCharsets.UTF_8);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentResolver resolver = getContentResolver();
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, "application/octet-stream");
                    values.put(
                            MediaStore.Downloads.RELATIVE_PATH,
                            Environment.DIRECTORY_DOWNLOADS + "/TIME-CAPITAL"
                    );
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) return false;
                    try (OutputStream os = resolver.openOutputStream(uri)) {
                        if (os == null) return false;
                        os.write(bytes);
                        os.flush();
                    }
                    return true;
                } else {
                    File dir = new File(
                            Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                            "TIME-CAPITAL"
                    );
                    if (!dir.exists()) dir.mkdirs();
                    File outFile = new File(dir, safeName);
                    try (FileOutputStream fos = new FileOutputStream(outFile, false)) {
                        fos.write(bytes);
                        fos.flush();
                    }
                    return true;
                }
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean shareBackupFile(String fileName, String contentUtf8, String chooserTitle) {
            try {
                if (fileName == null || contentUtf8 == null) return false;
                String safeName = fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
                if (safeName.isEmpty()) safeName = "time-capital-backup.tcbackup";
                File backupsDir = new File(getCacheDir(), "backups");
                if (!backupsDir.exists()) {
                    backupsDir.mkdirs();
                }
                File outFile = new File(backupsDir, safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile, false)) {
                    fos.write(contentUtf8.getBytes(StandardCharsets.UTF_8));
                    fos.flush();
                }
                Uri contentUri = FileProvider.getUriForFile(
                        MainActivity.this,
                        getPackageName() + ".fileprovider",
                        outFile
                );
                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType("application/octet-stream");
                shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                shareIntent.putExtra(Intent.EXTRA_SUBJECT, safeName);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                final Intent chooser = Intent.createChooser(
                        shareIntent,
                        chooserTitle != null && !chooserTitle.isEmpty()
                                ? chooserTitle
                                : "Share TIME CAPITAL backup"
                );
                runOnUiThread(() -> startActivity(chooser));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void syncContacts() {
            runOnUiThread(() -> {
                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.READ_CONTACTS)
                        == PackageManager.PERMISSION_GRANTED) {
                    readAndDispatchContacts();
                } else {
                    ActivityCompat.requestPermissions(
                            MainActivity.this,
                            new String[]{Manifest.permission.READ_CONTACTS},
                            REQ_CONTACTS_PERM
                    );
                }
            });
        }
    }

    private void readAndDispatchContacts() {
        new Thread(() -> {
            JSONArray arr = new JSONArray();
            java.util.HashSet<String> seen = new java.util.HashSet<>();
            try (Cursor cursor = getContentResolver().query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    new String[]{
                            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                            ContactsContract.CommonDataKinds.Phone.NUMBER
                    },
                    null,
                    null,
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
            )) {
                if (cursor != null) {
                    int nameIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME);
                    int numIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER);
                    while (cursor.moveToNext() && arr.length() < 300) {
                        String name = nameIdx >= 0 ? cursor.getString(nameIdx) : "";
                        String phone = numIdx >= 0 ? cursor.getString(numIdx) : "";
                        if (phone == null) continue;
                        String clean = phone.replaceAll("\\s+", "");
                        if (clean.isEmpty() || seen.contains(clean)) continue;
                        seen.add(clean);
                        JSONObject obj = new JSONObject();
                        obj.put("name", name != null ? name.trim() : "");
                        obj.put("phone", clean);
                        arr.put(obj);
                    }
                }
            } catch (Exception ignored) {
            }
            final String jsonPayload = arr.toString();
            runOnUiThread(() -> {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    String safe = JSONObject.quote(jsonPayload);
                    getBridge().getWebView().evaluateJavascript(
                            "window.__onTimeCapitalContactsSynced && window.__onTimeCapitalContactsSynced(true, " + safe + ");",
                            null
                    );
                }
            });
        }).start();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_CONTACTS_PERM) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                readAndDispatchContacts();
            } else if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().evaluateJavascript(
                        "window.__onTimeCapitalContactsSynced && window.__onTimeCapitalContactsSynced(false, '[]');",
                        null
                );
            }
        }
    }
}
