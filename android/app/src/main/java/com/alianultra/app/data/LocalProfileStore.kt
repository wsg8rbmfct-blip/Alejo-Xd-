package com.alianultra.app.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.alianultra.app.model.AppConfig
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

private val Context.dataStore by preferencesDataStore(name = "alian_ultra_store")

class LocalProfileStore(private val context: Context) {
    private val configKey = stringPreferencesKey("app_config_json_v1")
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        prettyPrint = true
    }

    val configFlow: Flow<AppConfig> = context.dataStore.data.map { prefs ->
        val raw = prefs[configKey] ?: return@map AppConfig()
        try {
            json.decodeFromString<AppConfig>(raw)
        } catch (_: Throwable) {
            AppConfig()
        }
    }

    suspend fun saveConfig(config: AppConfig) {
        val encoded = json.encodeToString(config)
        context.dataStore.edit { prefs ->
            prefs[configKey] = encoded
        }
    }

    suspend fun resetAll() {
        context.dataStore.edit { prefs ->
            prefs.remove(configKey)
        }
    }

    fun exportConfigJson(config: AppConfig): String = json.encodeToString(config)

    fun importConfigJson(rawJson: String): AppConfig? {
        return try {
            val parsed = json.decodeFromString<AppConfig>(rawJson)
            if (parsed.profiles.isEmpty()) null else parsed
        } catch (_: Throwable) {
            null
        }
    }
}
