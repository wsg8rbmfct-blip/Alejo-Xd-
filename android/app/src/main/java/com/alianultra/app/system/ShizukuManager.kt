package com.alianultra.app.system

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import com.alianultra.app.model.ShizukuStatus
import rikka.shizuku.Shizuku

class ShizukuManager(private val context: Context) {

    fun getStatus(): ShizukuStatus {
        val installed = isInstalled()
        val running = isRunning()
        val permission = if (running) hasPermission() else false
        return ShizukuStatus(
            installed = installed,
            running = running,
            permissionGranted = permission
        )
    }

    fun isInstalled(): Boolean {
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
            if (Shizuku.isPreV11()) {
                false
            } else {
                Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED
            }
        } catch (_: Throwable) {
            false
        }
    }

    fun requestPermission(): Boolean {
        if (!isRunning()) return false
        return try {
            if (Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED) {
                true
            } else {
                Shizuku.requestPermission(REQUEST_CODE_SHIZUKU)
                true
            }
        } catch (_: Throwable) {
            false
        }
    }

    fun openShizuku(): Boolean {
        val intent: Intent = context.packageManager.getLaunchIntentForPackage(SHIZUKU_PACKAGE)
            ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        return true
    }

    companion object {
        const val SHIZUKU_PACKAGE = "moe.shizuku.privileged.api"
        const val REQUEST_CODE_SHIZUKU = 4102
    }
}
