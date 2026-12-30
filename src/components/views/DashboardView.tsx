import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Gamepad2,
  Layers,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sliders,
  Smartphone,
  Terminal,
  Trash2,
  Wifi,
} from 'lucide-react';
import { BUILTIN_GAMES } from '../../data/defaults';
import {
  AppSettings,
  DeviceInfo,
  GamePackageEntry,
  NativeBridgeStatus,
  NavTab,
  SensitivityProfile,
} from '../../types/alian';
import { launchAndroidPackage } from '../../utils/nativeBridge';

interface DashboardViewProps {
  profile: SensitivityProfile;
  settings: AppSettings;
  deviceInfo: DeviceInfo;
  refreshRateHz: number | null;
  measuringHz: boolean;
  bridgeStatus: NativeBridgeStatus;
  onMeasureHz: () => void;
  onNavigate: (tab: NavTab) => void;
  onToggleOverlay: () => void;
  onSelectPackage: (packageName: string) => void;
  onAddCustomPackage: (entry: GamePackageEntry) => void;
  onRemoveCustomPackage: (packageName: string) => void;
  onNotify: (msg: string) => void;
}

export function DashboardView({
  profile,
  settings,
  deviceInfo,
  refreshRateHz,
  measuringHz,
  bridgeStatus,
  onMeasureHz,
  onNavigate,
  onToggleOverlay,
  onSelectPackage,
  onAddCustomPackage,
  onRemoveCustomPackage,
  onNotify,
}: DashboardViewProps) {
  const [showAddGame, setShowAddGame] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newPackage, setNewPackage] = useState('');

  // Combine native detected games (if inside Kotlin APK) with built-in Free Fire targets and user custom packages
  const allGames: GamePackageEntry[] = (() => {
    const map = new Map<string, GamePackageEntry>();
    BUILTIN_GAMES.forEach((g) => map.set(g.packageName, g));
    bridgeStatus.installedPackages.forEach((g) => map.set(g.packageName, g));
    settings.customPackages.forEach((g) => map.set(g.packageName, g));
    return Array.from(map.values());
  })();

  const activeGame = allGames.find((g) => g.packageName === settings.selectedPackage) ?? allGames[0];

  const handleAddGame = (e: React.FormEvent) => {
    e.preventDefault();
    const pkg = newPackage.trim().toLowerCase();
    const label = newLabel.trim();
    if (!label || !/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(pkg)) {
      onNotify('Introduce un nombre y un paquete Android válido (ej. com.dts.freefireth).');
      return;
    }
    onAddCustomPackage({
      packageName: pkg,
      label,
      publisher: 'Agregado manualmente',
      source: 'custom',
    });
    onSelectPackage(pkg);
    setNewLabel('');
    setNewPackage('');
    setShowAddGame(false);
    onNotify(`${label} añadido al selector.`);
  };

  const handleLaunchGame = (pkg: string, label: string) => {
    const mode = launchAndroidPackage(pkg);
    if (mode === 'native') {
      onNotify(`Abriendo ${label} mediante PackageManager.`);
    } else {
      onNotify(`Intent enviado para ${pkg}. En Android abrirá la app si está instalada.`);
    }
  };

  const statusCards = [
    {
      label: 'Dispositivo',
      icon: Smartphone,
      state: bridgeStatus.isNativeApp
        ? `${bridgeStatus.deviceManufacturer ?? 'Android'} ${bridgeStatus.deviceModel ?? ''}`.trim()
        : `${deviceInfo.platform} · ${deviceInfo.screenWidth}×${deviceInfo.screenHeight}`,
      detail: bridgeStatus.isNativeApp
        ? `Android ${bridgeStatus.androidVersion ?? '?'} (API ${bridgeStatus.sdkInt ?? '?'})`
        : `${deviceInfo.isAndroid ? 'Navegador Android' : 'Entorno web'} · DPR ${deviceInfo.pixelRatio.toFixed(1)}`,
      tone: 'neutral' as const,
      action: () => onNavigate('settings'),
    },
    {
      label: 'Shizuku',
      icon: ShieldAlert,
      state: !bridgeStatus.isNativeApp
        ? 'Requiere APK nativa'
        : bridgeStatus.shizukuPermissionGranted
        ? 'Permiso concedido'
        : bridgeStatus.shizukuRunning
        ? 'Servicio activo'
        : bridgeStatus.shizukuInstalled
        ? 'Instalado (detenido)'
        : 'No instalado',
      detail: !bridgeStatus.isNativeApp
        ? 'No verificable desde navegador'
        : bridgeStatus.shizukuRunning
        ? 'Binder activo'
        : 'Abre Shizuku para iniciar',
      tone:
        bridgeStatus.isNativeApp && bridgeStatus.shizukuPermissionGranted
          ? ('ok' as const)
          : bridgeStatus.isNativeApp && bridgeStatus.shizukuRunning
          ? ('warn' as const)
          : ('muted' as const),
      action: () => onNavigate('integration'),
    },
    {
      label: 'Depuración inalámbrica',
      icon: Wifi,
      state: !bridgeStatus.isNativeApp
        ? 'Sin acceso web'
        : bridgeStatus.wirelessAdbEnabled === true
        ? 'Habilitada'
        : bridgeStatus.wirelessAdbEnabled === false
        ? 'Deshabilitada'
        : 'Sin lectura',
      detail: !bridgeStatus.isNativeApp
        ? 'Se gestiona en Ajustes Android'
        : 'Lectura de adb_wifi_enabled',
      tone:
        bridgeStatus.isNativeApp && bridgeStatus.wirelessAdbEnabled === true
          ? ('ok' as const)
          : ('muted' as const),
      action: () => onNavigate('integration'),
    },
    {
      label: 'Conexión ADB',
      icon: Terminal,
      state: !bridgeStatus.isNativeApp
        ? 'Requiere módulo Kotlin'
        : bridgeStatus.adbAuthorized === true
        ? 'ADB activo'
        : bridgeStatus.adbAuthorized === false
        ? 'Inactivo'
        : 'No disponible',
      detail: !bridgeStatus.isNativeApp
        ? 'Incluye guía y comandos reales'
        : 'Estado de Settings.Global.ADB_ENABLED',
      tone:
        bridgeStatus.isNativeApp && bridgeStatus.adbAuthorized === true
          ? ('ok' as const)
          : ('muted' as const),
      action: () => onNavigate('integration'),
    },
  ];

  return (
    <div className="au-enter space-y-6">
      {/* Hero Summary Card */}
      <section className="au-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span>{bridgeStatus.isNativeApp ? 'Modo Android nativo' : 'Aplicación web / Arquitectura Kotlin'}</span>
              <span aria-hidden="true">·</span>
              <span>Almacenamiento local activo</span>
              <span aria-hidden="true">·</span>
              <span>Sin funciones prohibidas</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance">
              Panel de control de sensibilidad y superposición
            </h1>
            <p className="text-sm leading-relaxed text-zinc-400">
              Gestiona tus ejes X/Y, perfiles independientes y el menú flotante en una interfaz diseñada para Android.
              Las funciones protegidas de Shizuku, ADB y superposición global se integran mediante el módulo Kotlin incluido.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleOverlay}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#E11D2E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#F4283A] whitespace-nowrap"
            >
              <Layers className="h-4 w-4" />
              {settings.overlay.enabled ? 'Ocultar menú flotante' : 'Abrir menú flotante'}
            </button>
            <a
              href="/downloads/ALIAN-ULTRA-Android-Kotlin.zip"
              download="ALIAN-ULTRA-Android-Kotlin.zip"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              <Download className="h-4 w-4 text-[#E11D2E]" />
              Proyecto Android (.zip)
            </a>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
            >
              <Settings className="h-4 w-4" />
              Ajustes
            </button>
          </div>
        </div>
      </section>

      {/* Honest 4-State System Cards */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {statusCards.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="au-card group flex flex-col items-start justify-between rounded-2xl p-4 text-left transition-colors hover:border-white/20"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-400">{item.label}</span>
                <Icon className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-[#E11D2E]" />
              </div>
              <div className="mt-3 flex items-center gap-2">
                {item.tone === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : item.tone === 'warn' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                ) : null}
                <span className="text-sm font-semibold text-white">{item.state}</span>
              </div>
              <div className="mt-1 text-xs text-zinc-500">{item.detail}</div>
            </button>
          );
        })}
      </section>

      {/* Main 2-column grid: Active Sensitivity Summary + Real Free Fire Selector */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        {/* Active Profile Snapshot */}
        <div className="au-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">Perfil activo</h2>
              <span className="text-xs text-zinc-400">
                {profile.zone === 'all' ? 'Toda la pantalla' : profile.zone === 'left' ? 'Izquierda' : 'Derecha'}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-zinc-200">{profile.name}</p>
            <p className="mt-0.5 text-xs text-zinc-500">{profile.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/8 bg-black/50 p-3.5">
                <div className="text-xs text-zinc-400">Eje X</div>
                <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
                  {profile.axisX.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-white/8 bg-black/50 p-3.5">
                <div className="text-xs text-zinc-400">Eje Y</div>
                <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F4283A]">
                  {profile.axisY.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3.5 text-xs">
              <span className="text-zinc-400">Tasa de refresco detectada</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold tabular-nums text-white">
                  {refreshRateHz !== null ? `${refreshRateHz} Hz` : 'Sin medir'}
                </span>
                <button
                  type="button"
                  onClick={onMeasureHz}
                  disabled={measuringHz}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.06] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${measuringHz ? 'animate-spin' : ''}`} />
                  Medir
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('sensitivity')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap"
            >
              <Sliders className="h-3.5 w-3.5" />
              Ajustar X / Y
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profiles')}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap"
            >
              Gestionar perfiles
            </button>
          </div>
        </div>

        {/* Free Fire Real Package Selector */}
        <div className="au-card flex flex-col rounded-2xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Selector de juego (Free Fire)</h2>
              <p className="text-xs text-zinc-400">
                {bridgeStatus.isNativeApp
                  ? 'Listado leído con PackageManager del dispositivo.'
                  : 'En Android APK lee los paquetes reales instalados. En web permite elegir y lanzar vía Intent.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddGame((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar paquete
            </button>
          </div>

          {showAddGame && (
            <form
              onSubmit={handleAddGame}
              className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-white/10 bg-black/50 p-3 sm:grid-cols-12"
            >
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Nombre (ej. Free Fire Advance)"
                className="rounded-lg border border-white/10 bg-[#0E0E12] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#E11D2E] focus:outline-none sm:col-span-4"
              />
              <input
                type="text"
                value={newPackage}
                onChange={(e) => setNewPackage(e.target.value)}
                placeholder="com.dts.freefireadv"
                className="rounded-lg border border-white/10 bg-[#0E0E12] px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E11D2E] focus:outline-none sm:col-span-5"
              />
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-[#E11D2E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#F4283A] sm:col-span-3"
              >
                Guardar
              </button>
            </form>
          )}

          <div className="mt-4 divide-y divide-white/8">
            {allGames.map((game) => {
              const selected = game.packageName === activeGame?.packageName;
              return (
                <div
                  key={game.packageName}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPackage(game.packageName);
                      onNotify(`Seleccionado: ${game.label}`);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        selected
                          ? 'border-[#E11D2E]/60 bg-[#E11D2E]/15 text-[#F4283A]'
                          : 'border-white/10 bg-black/50 text-zinc-400'
                      }`}
                    >
                      <Gamepad2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-white">{game.label}</span>
                        {selected && <span className="text-[11px] font-medium text-[#F4283A]">Seleccionado</span>}
                      </div>
                      <div className="truncate font-mono text-[11px] text-zinc-500">
                        {game.packageName}
                        {game.installedOnDevice === true && ' · Instalado'}
                        {game.installedOnDevice === false && ' · No detectado'}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLaunchGame(game.packageName, game.label)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Abrir
                    </button>
                    {game.source === 'custom' && (
                      <button
                        type="button"
                        aria-label={`Eliminar ${game.label}`}
                        onClick={() => onRemoveCustomPackage(game.packageName)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-500 hover:border-[#E11D2E]/40 hover:text-[#F4283A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
