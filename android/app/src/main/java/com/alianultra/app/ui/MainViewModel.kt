package com.alianultra.app.ui

import android.app.Application
import android.provider.Settings
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.alianultra.app.AlianUltraApplication
import com.alianultra.app.data.SensitivityProfileCodec
import com.alianultra.app.model.AdbStatus
import com.alianultra.app.model.AppConfig
import com.alianultra.app.model.GamePackageItem
import com.alianultra.app.model.ReticleConfig
import com.alianultra.app.model.SensitivityProfile
import com.alianultra.app.model.ShizukuStatus
import com.alianultra.app.model.clampAxis
import com.alianultra.app.overlay.FloatingOverlayService
import com.alianultra.app.system.AppSelectorManager
import com.alianultra.app.system.ShizukuManager
import com.alianultra.app.system.WirelessAdbManager
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val store = (application as AlianUltraApplication).profileStore
    val shizukuManager = ShizukuManager(application)
    val adbManager = WirelessAdbManager(application)
    val appSelectorManager = AppSelectorManager(application)

    private val _config = MutableStateFlow(AppConfig())
    val config: StateFlow<AppConfig> = _config.asStateFlow()

    private val _shizukuStatus = MutableStateFlow(ShizukuStatus())
    val shizukuStatus: StateFlow<ShizukuStatus> = _shizukuStatus.asStateFlow()

    private val _adbStatus = MutableStateFlow(AdbStatus())
    val adbStatus: StateFlow<AdbStatus> = _adbStatus.asStateFlow()

    private val _games = MutableStateFlow<List<GamePackageItem>>(emptyList())
    val games: StateFlow<List<GamePackageItem>> = _games.asStateFlow()

    private val _overlayGranted = MutableStateFlow(false)
    val overlayGranted: StateFlow<Boolean> = _overlayGranted.asStateFlow()

    private val _overlayActive = MutableStateFlow(false)
    val overlayActive: StateFlow<Boolean> = _overlayActive.asStateFlow()

    private val _toast = MutableStateFlow<String?>(null)
    val toast: StateFlow<String?> = _toast.asStateFlow()

    init {
        viewModelScope.launch {
            store.configFlow.collect { saved ->
                _config.value = saved
            }
        }
        refreshSystemStates()
    }

    fun refreshSystemStates() {
        _shizukuStatus.value = shizukuManager.getStatus()
        _adbStatus.value = adbManager.getStatus()
        _games.value = appSelectorManager.loadSelectableGames()
        _overlayGranted.value = Settings.canDrawOverlays(getApplication())
        _overlayActive.value = FloatingOverlayService.isRunning
    }

    fun notify(msg: String) {
        _toast.value = msg
    }

    fun clearToast() {
        _toast.value = null
    }

    private fun updateConfig(transform: (AppConfig) -> AppConfig) {
        val next = transform(_config.value)
        _config.value = next
        viewModelScope.launch {
            store.saveConfig(next)
            FloatingOverlayService.refresh(getApplication())
        }
    }

    fun selectProfile(id: String) = updateConfig { it.copy(activeProfileId = id) }

    fun updateActiveProfile(transform: (SensitivityProfile) -> SensitivityProfile) {
        updateConfig { cfg ->
            cfg.copy(
                profiles = cfg.profiles.map { p ->
                    if (p.id == cfg.activeProfileId) {
                        val updated = transform(p)
                        updated.copy(
                            axisX = clampAxis(updated.axisX),
                            axisY = clampAxis(updated.axisY)
                        )
                    } else p
                }
            )
        }
    }

    fun createProfile(name: String) {
        val active = currentProfile()
        val created = active.copy(
            id = "profile-${System.currentTimeMillis()}",
            name = name.trim().ifBlank { "Perfil ${_config.value.profiles.size + 1}" }
        )
        updateConfig { cfg ->
            cfg.copy(activeProfileId = created.id, profiles = cfg.profiles + created)
        }
        notify("Perfil creado: ${created.name}")
    }

    fun duplicateProfile(id: String) {
        val src = _config.value.profiles.firstOrNull { it.id == id } ?: return
        val copy = src.copy(
            id = "profile-${System.currentTimeMillis()}",
            name = "${src.name} (Copia)"
        )
        updateConfig { cfg ->
            cfg.copy(activeProfileId = copy.id, profiles = cfg.profiles + copy)
        }
        notify("Perfil duplicado.")
    }

    fun deleteProfile(id: String) {
        if (_config.value.profiles.size <= 1) return
        updateConfig { cfg ->
            val remaining = cfg.profiles.filterNot { it.id == id }
            val nextId = if (cfg.activeProfileId == id) remaining.first().id else cfg.activeProfileId
            cfg.copy(activeProfileId = nextId, profiles = remaining)
        }
        notify("Perfil eliminado.")
    }

    fun resetActiveProfile() {
        updateActiveProfile {
            it.copy(axisX = 1.00f, axisY = 1.00f, globalEnabled = true, dpiReference = 411)
        }
        notify("Ejes restablecidos a 1.00 / 1.00.")
    }

    fun selectGamePackage(pkg: String) {
        updateConfig { it.copy(selectedPackage = pkg) }
        notify("Juego seleccionado: $pkg")
    }

    fun updateTheme(themeName: String) {
        updateConfig { it.copy(themeName = themeName) }
    }

    fun updateOverlayOpacity(opacity: Float) {
        updateConfig { it.copy(overlayOpacity = opacity.coerceIn(0.55f, 1.0f)) }
    }

    fun updateReticle(transform: (ReticleConfig) -> ReticleConfig) {
        updateConfig { it.copy(reticle = transform(it.reticle)) }
    }

    fun exportShareCode(): String = SensitivityProfileCodec.encode(currentProfile())

    fun importShareCode(code: String) {
        val decoded = SensitivityProfileCodec.decode(code)
        if (decoded == null) {
            notify("Código inválido. Debe comenzar con ALIAN-.")
            return
        }
        updateConfig { cfg ->
            cfg.copy(activeProfileId = decoded.id, profiles = cfg.profiles + decoded)
        }
        notify("Preset importado: ${decoded.name}")
    }

    fun exportJson(): String = store.exportConfigJson(_config.value)

    fun resetAll() {
        viewModelScope.launch {
            store.resetAll()
            FloatingOverlayService.stop(getApplication())
            _overlayActive.value = false
            notify("Configuración restablecida.")
        }
    }

    fun toggleOverlay() {
        val ctx = getApplication<Application>()
        if (FloatingOverlayService.isRunning) {
            FloatingOverlayService.stop(ctx)
            _overlayActive.value = false
            notify("Menú flotante detenido.")
        } else {
            val started = FloatingOverlayService.start(ctx)
            _overlayActive.value = started
            if (started) {
                notify("Menú flotante iniciado sobre otras apps.")
            } else {
                notify("Concede el permiso de superposición primero.")
            }
        }
    }

    fun currentProfile(): SensitivityProfile {
        val cfg = _config.value
        return cfg.profiles.firstOrNull { it.id == cfg.activeProfileId } ?: cfg.profiles.first()
    }
}
