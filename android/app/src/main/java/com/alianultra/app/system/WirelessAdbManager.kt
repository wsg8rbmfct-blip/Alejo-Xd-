package com.alianultra.app.system

import android.content.Context
import android.content.Intent
import android.provider.Settings
import com.alianultra.app.model.AdbStatus

class WirelessAdbManager(private val context: Context) {

    fun getStatus(): AdbStatus {
        val usbEnabled = try {
            Settings.Global.getInt(context.contentResolver, Settings.Global.ADB_ENABLED, 0) == 1
        } catch (_: Throwable) {
            null
        }

        val wifiEnabled = try {
            Settings.Global.getInt(context.contentResolver, "adb_wifi_enabled", 0) == 1
        } catch (_: Throwable) {
            null
        }

        return AdbStatus(
            usbAdbEnabled = usbEnabled,
            wirelessAdbEnabled = wifiEnabled
        )
    }

    /**
     * Abre únicamente los ajustes oficiales de desarrollador para que el usuario
     * active o autorice ADB / depuración inalámbrica manualmente.
     */
    fun openDeveloperOptions(): Boolean {
        return try {
            val intent = Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Throwable) {
            false
        }
    }
}
