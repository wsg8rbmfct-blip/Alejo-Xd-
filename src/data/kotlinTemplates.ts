import { KotlinTemplateFile } from '../types/alian';

export const KOTLIN_TEMPLATES: KotlinTemplateFile[] = [
  {
    id: 'manifest',
    filename: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    title: 'Manifiesto y permisos reales',
    summary: 'Declara superposición sobre otras apps, visibilidad de Free Fire y Shizuku, y servicio en primer plano.',
    code: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Permiso para mostrar menú flotante sobre otras aplicaciones -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.INTERNET" />

    <!-- Visibilidad explícita de paquetes (Android 11+) sin permisos abusivos -->
    <queries>
        <package android:name="com.dts.freefireth" />
        <package android:name="com.dts.freefiremax" />
        <package android:name="moe.shizuku.privileged.api" />
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application
        android:name=".AlianUltraApp"
        android:label="ALIAN ULTRA"
        android:theme="@style/Theme.AlianUltra"
        android:allowBackup="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Proveedor oficial de Shizuku API v13 -->
        <provider
            android:name="rikka.shizuku.ShizukuProvider"
            android:authorities="\${applicationId}.shizuku"
            android:enabled="true"
            android:exported="true"
            android:multiprocess="false"
            android:permission="android.permission.INTERACT_ACROSS_USERS_FULL" />

        <!-- Servicio de menú flotante sobre otras aplicaciones -->
        <service
            android:name=".overlay.FloatingOverlayService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="floating_sensitivity_panel" />
        </service>
    </application>
</manifest>`,
  },
  {
    id: 'gradle',
    filename: 'build.gradle.kts',
    path: 'app/build.gradle.kts',
    language: 'gradle',
    title: 'Dependencias Shizuku y AndroidX',
    summary: 'Configuración Gradle con la API oficial de Shizuku (RikkaApps) y WebKit.',
    code: `dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")

    // API oficial de Shizuku (sin root)
    val shizukuVersion = "13.1.5"
    implementation("dev.rikka.shizuku:api:\$shizukuVersion")
    implementation("dev.rikka.shizuku:provider:\$shizukuVersion")
}`,
  },
  {
    id: 'shizuku',
    filename: 'ShizukuManager.kt',
    path: 'app/src/main/java/com/alianultra/bridge/ShizukuManager.kt',
    language: 'kotlin',
    title: 'Detección real de Shizuku',
    summary: 'Comprueba instalación, servicio binder activo y permisos reales sin simular estados.',
    code: `package com.alianultra.bridge

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import rikka.shizuku.Shizuku

object ShizukuManager {
    const val SHIZUKU_PACKAGE = "moe.shizuku.privileged.api"
    const val REQUEST_CODE_SHIZUKU = 4102

    fun isInstalled(context: Context): Boolean {
        return try {
            context.packageManager.getPackageInfo(SHIZUKU_PACKAGE, 0)
            true
        } catch (_: PackageManager.NameNotFoundException) {
            false
        }
    }

    fun isRunning(): Boolean {
        return try {
            Shizuku.pingBinder()
        } catch (_: Throwable) {
            false
        }
    }

    fun hasPermission(): Boolean {
        if (!isRunning()) return false
        return try {
            if (Shizuku.isPreV11()) false
            else Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED
        } catch (_: Throwable) {
            false
        }
    }

    fun requestPermission() {
        if (!isRunning()) return
        if (!Shizuku.shouldShowRequestPermissionRationale() && !hasPermission()) {
            Shizuku.requestPermission(REQUEST_CODE_SHIZUKU)
        }
    }

    fun openShizuku(context: Context): Boolean {
        val intent: Intent = context.packageManager
            .getLaunchIntentForPackage(SHIZUKU_PACKAGE) ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        return true
    }
}`,
  },
  {
    id: 'app-selector',
    filename: 'AppSelectorManager.kt',
    path: 'app/src/main/java/com/alianultra/bridge/AppSelectorManager.kt',
    language: 'kotlin',
    title: 'Selector real de Free Fire y apps',
    summary: 'Consulta los paquetes reales instalados mediante PackageManager y lanza la app elegida.',
    code: `package com.alianultra.bridge

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import kotlinx.serialization.Serializable

@Serializable
data class InstalledGameDto(
    val packageName: String,
    val label: String,
    val publisher: String,
    val installedOnDevice: Boolean
)

object AppSelectorManager {
    private val priorityPackages = listOf(
        "com.dts.freefireth" to "Free Fire",
        "com.dts.freefiremax" to "Free Fire MAX"
    )

    fun getInstalledGames(context: Context): List<InstalledGameDto> {
        val pm = context.packageManager
        val results = mutableListOf<InstalledGameDto>()

        for ((pkg, defaultLabel) in priorityPackages) {
            val installed = isPackageInstalled(pm, pkg)
            val label = if (installed) {
                pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
            } else {
                defaultLabel
            }
            results.add(
                InstalledGameDto(
                    packageName = pkg,
                    label = label,
                    publisher = "Garena International",
                    installedOnDevice = installed
                )
            )
        }

        // Lista adicional de apps de usuario con actividad principal
        val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val launchable = pm.queryIntentActivities(launcherIntent, 0)
        for (resolveInfo in launchable) {
            val pkg = resolveInfo.activityInfo.packageName
            if (priorityPackages.any { it.first == pkg }) continue
            val appInfo = resolveInfo.activityInfo.applicationInfo
            val isGame = (appInfo.category == ApplicationInfo.CATEGORY_GAME)
            if (isGame) {
                results.add(
                    InstalledGameDto(
                        packageName = pkg,
                        label = resolveInfo.loadLabel(pm).toString(),
                        publisher = "Instalado en el dispositivo",
                        installedOnDevice = true
                    )
                )
            }
        }
        return results
    }

    private fun isPackageInstalled(pm: PackageManager, packageName: String): Boolean {
        return try {
            pm.getPackageInfo(packageName, 0)
            true
        } catch (_: PackageManager.NameNotFoundException) {
            false
        }
    }

    fun launchPackage(context: Context, packageName: String): Boolean {
        val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        return true
    }
}`,
  },
  {
    id: 'overlay',
    filename: 'FloatingOverlayService.kt',
    path: 'app/src/main/java/com/alianultra/overlay/FloatingOverlayService.kt',
    language: 'kotlin',
    title: 'Menú flotante sobre otras apps',
    summary: 'Servicio foreground real con WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY arrastrable.',
    code: `package com.alianultra.overlay

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import com.alianultra.R

class FloatingOverlayService : Service() {
    private lateinit var windowManager: WindowManager
    private var overlayView: View? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return
        }
        startForeground(NOTIFICATION_ID, createNotification())
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        attachOverlay()
    }

    private fun attachOverlay() {
        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 24
            y = 180
        }

        val view = LayoutInflater.from(this).inflate(R.layout.overlay_floating_bar, null)
        var initialX = 0
        var initialY = 0
        var touchX = 0f
        var touchY = 0f

        view.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    params.x = initialX + (event.rawX - touchX).toInt()
                    params.y = initialY + (event.rawY - touchY).toInt()
                    windowManager.updateViewLayout(view, params)
                    true
                }
                else -> false
            }
        }

        overlayView = view
        windowManager.addView(view, params)
    }

    private fun createNotification(): Notification {
        val channelId = "alian_ultra_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Menú Flotante ALIAN ULTRA",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("ALIAN ULTRA activo")
            .setContentText("Menú flotante listo sobre tus aplicaciones")
            .setSmallIcon(R.drawable.ic_alian_mark)
            .setOngoing(true)
            .build()
    }

    override fun onDestroy() {
        overlayView?.let { windowManager.removeView(it) }
        overlayView = null
        super.onDestroy()
    }

    companion object {
        const val NOTIFICATION_ID = 7001
    }
}`,
  },
  {
    id: 'bridge',
    filename: 'MainActivityBridge.kt',
    path: 'app/src/main/java/com/alianultra/bridge/MainActivityBridge.kt',
    language: 'kotlin',
    title: 'Puente WebView ↔ Kotlin',
    summary: 'Conecta esta interfaz React con las comprobaciones nativas reales mediante AlianUltraBridge.',
    code: `package com.alianultra.bridge

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.webkit.JavascriptInterface
import androidx.core.content.ContextCompat
import com.alianultra.overlay.FloatingOverlayService
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

class MainActivityBridge(private val context: Context) {

    @JavascriptInterface
    fun getStatusJson(): String {
        val adbEnabled = try {
            Settings.Global.getInt(context.contentResolver, Settings.Global.ADB_ENABLED, 0) == 1
        } catch (_: Throwable) { false }

        val wifiAdbEnabled = try {
            Settings.Global.getInt(context.contentResolver, "adb_wifi_enabled", 0) == 1
        } catch (_: Throwable) { false }

        val json = buildJsonObject {
            put("shizukuInstalled", ShizukuManager.isInstalled(context))
            put("shizukuRunning", ShizukuManager.isRunning())
            put("shizukuPermissionGranted", ShizukuManager.hasPermission())
            put("wirelessAdbEnabled", wifiAdbEnabled)
            put("adbAuthorized", adbEnabled)
            put("overlayPermissionGranted", Settings.canDrawOverlays(context))
            put("deviceManufacturer", Build.MANUFACTURER)
            put("deviceModel", Build.MODEL)
            put("androidVersion", Build.VERSION.RELEASE)
            put("sdkInt", Build.VERSION.SDK_INT)
        }
        return json.toString()
    }

    @JavascriptInterface
    fun getInstalledPackagesJson(): String {
        return Json.encodeToString(AppSelectorManager.getInstalledGames(context))
    }

    @JavascriptInterface
    fun requestShizukuPermission() {
        ShizukuManager.requestPermission()
    }

    @JavascriptInterface
    fun openShizuku(): Boolean = ShizukuManager.openShizuku(context)

    @JavascriptInterface
    fun openDeveloperSettings(): Boolean {
        return try {
            val intent = Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Throwable) { false }
    }

    @JavascriptInterface
    fun requestOverlayPermission(): Boolean {
        return try {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:\${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Throwable) { false }
    }

    @JavascriptInterface
    fun startFloatingOverlay(profileJson: String): Boolean {
        if (!Settings.canDrawOverlays(context)) return false
        val intent = Intent(context, FloatingOverlayService::class.java)
            .putExtra("profile_json", profileJson)
        ContextCompat.startForegroundService(context, intent)
        return true
    }

    @JavascriptInterface
    fun stopFloatingOverlay(): Boolean {
        return context.stopService(Intent(context, FloatingOverlayService::class.java))
    }

    @JavascriptInterface
    fun launchPackage(packageName: String): Boolean {
        return AppSelectorManager.launchPackage(context, packageName)
    }
}`,
  },
];
