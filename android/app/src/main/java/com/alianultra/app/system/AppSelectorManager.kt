package com.alianultra.app.system

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import com.alianultra.app.model.GamePackageItem

class AppSelectorManager(private val context: Context) {

    private val priorityTargets = listOf(
        Triple("com.dts.freefireth", "Free Fire", "Garena International"),
        Triple("com.dts.freefiremax", "Free Fire MAX", "Garena International")
    )

    fun loadSelectableGames(): List<GamePackageItem> {
        val pm = context.packageManager
        val list = mutableListOf<GamePackageItem>()

        for ((pkg, fallbackLabel, publisher) in priorityTargets) {
            val installed = isInstalled(pm, pkg)
            val label = if (installed) {
                try {
                    pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
                } catch (_: Throwable) {
                    fallbackLabel
                }
            } else {
                fallbackLabel
            }
            list.add(
                GamePackageItem(
                    packageName = pkg,
                    label = label,
                    publisher = publisher,
                    installed = installed
                )
            )
        }

        // También detecta juegos adicionales instalados en el teléfono real
        try {
            val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            val activities = pm.queryIntentActivities(launcherIntent, 0)
            for (info in activities) {
                val pkg = info.activityInfo.packageName
                if (priorityTargets.any { it.first == pkg }) continue
                val appInfo = info.activityInfo.applicationInfo
                if (appInfo.category == ApplicationInfo.CATEGORY_GAME) {
                    list.add(
                        GamePackageItem(
                            packageName = pkg,
                            label = info.loadLabel(pm).toString(),
                            publisher = "Juego instalado",
                            installed = true
                        )
                    )
                }
            }
        } catch (_: Throwable) {
            // Ignora restricciones de OEM si ocurren
        }

        return list
    }

    fun launchPackage(packageName: String): Boolean {
        return try {
            val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Throwable) {
            false
        }
    }

    private fun isInstalled(pm: PackageManager, packageName: String): Boolean {
        return try {
            pm.getPackageInfo(packageName, 0)
            true
        } catch (_: PackageManager.NameNotFoundException) {
            false
        }
    }
}
