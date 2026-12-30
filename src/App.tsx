import { useEffect, useState } from 'react';
import {
  FolderKanban,
  Layers,
  LayoutDashboard,
  Settings,
  Shield,
  Sliders,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { FloatingOverlay } from './components/FloatingOverlay';
import { DashboardView } from './components/views/DashboardView';
import { NativeBridgeView } from './components/views/NativeBridgeView';
import { OverlayView } from './components/views/OverlayView';
import { ProfilesView } from './components/views/ProfilesView';
import { SensitivityView } from './components/views/SensitivityView';
import { SettingsView } from './components/views/SettingsView';
import { DEFAULT_PROFILES, DEFAULT_SETTINGS } from './data/defaults';
import {
  AppSettings,
  DeviceInfo,
  GamePackageEntry,
  NativeBridgeStatus,
  NavTab,
  OverlayConfig,
  SensitivityProfile,
  ThemeVariant,
} from './types/alian';
import {
  collectDeviceInfo,
  getNativeBridgeStatus,
  measureRefreshRateHz,
} from './utils/nativeBridge';
import {
  clearAllStorage,
  getStorageByteSize,
  loadActiveProfileId,
  loadProfiles,
  loadSettings,
  saveActiveProfileId,
  saveProfiles,
  saveSettings,
} from './utils/storage';

const INITIAL_DEVICE_INFO: DeviceInfo = {
  platform: 'Navegador',
  isAndroid: false,
  isMobile: false,
  userAgent: '',
  screenWidth: 0,
  screenHeight: 0,
  viewportWidth: 0,
  viewportHeight: 0,
  pixelRatio: 1,
  hardwareConcurrency: null,
  deviceMemoryGb: null,
  touchPoints: 0,
  language: 'es',
  online: true,
  storageBytes: 0,
  batteryLevel: null,
  batteryCharging: null,
};

const NAV_ITEMS: Array<{ id: NavTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Panel principal', shortLabel: 'Panel', icon: LayoutDashboard },
  { id: 'sensitivity', label: 'Sensibilidad X/Y', shortLabel: 'X / Y', icon: Sliders },
  { id: 'overlay', label: 'Menú flotante', shortLabel: 'Overlay', icon: Layers },
  { id: 'profiles', label: 'Perfiles', shortLabel: 'Perfiles', icon: FolderKanban },
  { id: 'integration', label: 'Shizuku y ADB', shortLabel: 'Shizuku', icon: Shield },
  { id: 'settings', label: 'Ajustes', shortLabel: 'Ajustes', icon: Settings },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [profiles, setProfiles] = useState<SensitivityProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    loadActiveProfileId(loadProfiles())
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(INITIAL_DEVICE_INFO);
  const [bridgeStatus, setBridgeStatus] = useState<NativeBridgeStatus>(() => getNativeBridgeStatus());
  const [refreshRateHz, setRefreshRateHz] = useState<number | null>(null);
  const [measuringHz, setMeasuringHz] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? DEFAULT_PROFILES[0];

  useEffect(() => {
    saveProfiles(profiles);
    setDeviceInfo((prev) => ({ ...prev, storageBytes: getStorageByteSize() }));
  }, [profiles]);

  useEffect(() => {
    saveActiveProfileId(activeProfileId);
  }, [activeProfileId]);

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.setAttribute('data-theme', settings.theme);
    setDeviceInfo((prev) => ({ ...prev, storageBytes: getStorageByteSize() }));
  }, [settings]);

  useEffect(() => {
    let mounted = true;
    collectDeviceInfo().then((info) => {
      if (mounted) setDeviceInfo(info);
    });
    const onResize = () => {
      setDeviceInfo((prev) => ({
        ...prev,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      }));
    };
    window.addEventListener('resize', onResize);
    return () => {
      mounted = false;
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const handleRefreshBridge = () => {
    setBridgeStatus(getNativeBridgeStatus());
  };

  const handleMeasureHz = async () => {
    setMeasuringHz(true);
    try {
      const hz = await measureRefreshRateHz(900);
      setRefreshRateHz(hz);
      notify(`Tasa de refresco medida: ${hz} Hz.`);
    } finally {
      setMeasuringHz(false);
    }
  };

  const updateActiveProfile = (patch: Partial<SensitivityProfile>) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfile.id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      )
    );
  };

  const updateProfileById = (id: string, patch: Partial<SensitivityProfile>) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p))
    );
  };

  const handleSaveAsNewProfile = (name: string) => {
    const fresh: SensitivityProfile = {
      ...activeProfile,
      id: `profile-${Date.now()}`,
      name,
      updatedAt: new Date().toISOString(),
    };
    setProfiles((prev) => [...prev, fresh]);
    setActiveProfileId(fresh.id);
    notify(`Perfil "${name}" creado y activado.`);
  };

  const handleCreateProfile = (profile: SensitivityProfile) => {
    setProfiles((prev) => [...prev, profile]);
  };

  const handleImportProfilesBulk = (list: SensitivityProfile[]) => {
    setProfiles((prev) => [...prev, ...list]);
    if (list[0]) setActiveProfileId(list[0].id);
  };

  const handleDuplicateProfile = (id: string) => {
    const source = profiles.find((p) => p.id === id);
    if (!source) return;
    const copy: SensitivityProfile = {
      ...source,
      id: `profile-${Date.now()}`,
      name: `${source.name} (Copia)`,
      updatedAt: new Date().toISOString(),
    };
    setProfiles((prev) => [...prev, copy]);
    setActiveProfileId(copy.id);
    notify(`Perfil duplicado como "${copy.name}".`);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    if (activeProfileId === id) {
      setActiveProfileId(next[0].id);
    }
    notify('Perfil eliminado.');
  };

  const handleResetActiveProfile = () => {
    updateActiveProfile({
      mode: 'normal',
      globalEnabled: true,
      axisX: 1.0,
      axisY: 1.0,
      zone: 'all',
      dpiReference: 411,
    });
    notify('Valores del perfil restablecidos a 1.00 / 1.00.');
  };

  const handleChangeOverlay = (overlay: OverlayConfig) => {
    setSettings((prev) => ({ ...prev, overlay }));
  };

  const handleToggleOverlayQuick = () => {
    setSettings((prev) => ({
      ...prev,
      overlay: { ...prev.overlay, enabled: !prev.overlay.enabled, expanded: true },
    }));
  };

  const handleSelectPackage = (packageName: string) => {
    setSettings((prev) => ({ ...prev, selectedPackage: packageName }));
  };

  const handleAddCustomPackage = (entry: GamePackageEntry) => {
    setSettings((prev) => {
      const exists = prev.customPackages.some((g) => g.packageName === entry.packageName);
      if (exists) return prev;
      return { ...prev, customPackages: [...prev.customPackages, entry] };
    });
  };

  const handleRemoveCustomPackage = (packageName: string) => {
    setSettings((prev) => ({
      ...prev,
      customPackages: prev.customPackages.filter((g) => g.packageName !== packageName),
      selectedPackage:
        prev.selectedPackage === packageName ? 'com.dts.freefireth' : prev.selectedPackage,
    }));
    notify('Paquete eliminado.');
  };

  const handleChangeTheme = (theme: ThemeVariant) => {
    setSettings((prev) => ({ ...prev, theme }));
    notify('Tema oscuro actualizado.');
  };

  const handleResetAll = () => {
    clearAllStorage();
    setProfiles(DEFAULT_PROFILES);
    setActiveProfileId(DEFAULT_PROFILES[0].id);
    setSettings(DEFAULT_SETTINGS);
    notify('Configuración restablecida a los valores iniciales.');
  };

  return (
    <div className="au-canvas min-h-screen text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col justify-between border-r border-white/8 bg-[#050507] p-5 lg:flex">
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="block text-left focus-visible:outline-none"
          >
            <BrandLogo />
          </button>

          <nav className="space-y-1" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#E11D2E]/15 text-white'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#E11D2E]' : 'text-zinc-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={handleToggleOverlayQuick}
            className={`flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              settings.overlay.enabled
                ? 'border border-[#E11D2E]/50 bg-[#E11D2E]/15 text-[#F4283A]'
                : 'bg-[#E11D2E] text-white hover:bg-[#F4283A]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {settings.overlay.enabled ? 'Ocultar menú flotante' : 'Abrir menú flotante'}
          </button>
          <p className="text-[11px] leading-relaxed text-zinc-500">
            {bridgeStatus.isNativeApp
              ? 'Conectado al módulo Kotlin nativo.'
              : 'Vista web local · Incluye código Kotlin real para Android Studio.'}
          </p>
        </div>
      </aside>

      {/* Mobile Compact Top Bar (h-14 = 56px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/8 bg-black/90 px-4 backdrop-blur-md lg:hidden">
        <button type="button" onClick={() => setActiveTab('dashboard')}>
          <BrandLogo compact />
        </button>
        <button
          type="button"
          onClick={handleToggleOverlayQuick}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${
            settings.overlay.enabled
              ? 'border border-[#E11D2E]/50 bg-[#E11D2E]/15 text-[#F4283A]'
              : 'bg-[#E11D2E] text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Overlay
        </button>
      </header>

      {/* Main Content */}
      <main className="min-h-screen px-4 pb-20 pt-5 sm:px-6 lg:ml-[240px] lg:px-8 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-6xl">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={activeProfile}
              settings={settings}
              deviceInfo={deviceInfo}
              refreshRateHz={refreshRateHz}
              measuringHz={measuringHz}
              bridgeStatus={bridgeStatus}
              onMeasureHz={handleMeasureHz}
              onNavigate={setActiveTab}
              onToggleOverlay={handleToggleOverlayQuick}
              onSelectPackage={handleSelectPackage}
              onAddCustomPackage={handleAddCustomPackage}
              onRemoveCustomPackage={handleRemoveCustomPackage}
              onNotify={notify}
            />
          )}

          {activeTab === 'sensitivity' && (
            <SensitivityView
              profile={activeProfile}
              profiles={profiles}
              onSelectProfile={setActiveProfileId}
              onUpdateProfile={updateActiveProfile}
              onSaveAsNewProfile={handleSaveAsNewProfile}
              onDuplicateProfile={handleDuplicateProfile}
              onDeleteProfile={handleDeleteProfile}
              onResetProfile={handleResetActiveProfile}
              onNotify={notify}
            />
          )}

          {activeTab === 'overlay' && (
            <OverlayView
              settings={settings}
              profile={activeProfile}
              bridgeStatus={bridgeStatus}
              onChangeOverlay={handleChangeOverlay}
              onNotify={notify}
            />
          )}

          {activeTab === 'profiles' && (
            <ProfilesView
              profiles={profiles}
              activeProfileId={activeProfile.id}
              onSelectProfile={setActiveProfileId}
              onCreateProfile={handleCreateProfile}
              onUpdateProfileById={updateProfileById}
              onDuplicateProfile={handleDuplicateProfile}
              onDeleteProfile={handleDeleteProfile}
              onImportProfilesBulk={handleImportProfilesBulk}
              onNotify={notify}
            />
          )}

          {activeTab === 'integration' && (
            <NativeBridgeView
              bridgeStatus={bridgeStatus}
              onRefreshBridge={handleRefreshBridge}
              onNotify={notify}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              deviceInfo={deviceInfo}
              refreshRateHz={refreshRateHz}
              bridgeStatus={bridgeStatus}
              onChangeTheme={handleChangeTheme}
              onResetAll={handleResetAll}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (h-14 = 56px; top+bottom = 112px < 15% of 812px phone height) */}
      <nav
        aria-label="Navegación inferior"
        className="fixed inset-x-0 bottom-0 z-30 grid h-14 grid-cols-6 border-t border-white/10 bg-black/95 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[#F4283A]' : 'text-zinc-500'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Draggable Floating Overlay & Optional Reticle */}
      <FloatingOverlay
        overlay={settings.overlay}
        profile={activeProfile}
        profiles={profiles}
        onChangeOverlay={handleChangeOverlay}
        onUpdateProfile={updateActiveProfile}
        onSelectProfile={setActiveProfileId}
        onImportProfile={(p) => {
          handleCreateProfile(p);
          setActiveProfileId(p.id);
        }}
        onNotify={notify}
      />

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-white/15 bg-[#121216]/95 px-4 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-md lg:bottom-6 whitespace-nowrap max-w-[calc(100vw-24px)] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
