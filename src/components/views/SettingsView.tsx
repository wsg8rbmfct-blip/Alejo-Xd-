import { useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { APP_VERSION } from '../../data/defaults';
import { AppSettings, DeviceInfo, NativeBridgeStatus, ThemeVariant } from '../../types/alian';

interface SettingsViewProps {
  settings: AppSettings;
  deviceInfo: DeviceInfo;
  refreshRateHz: number | null;
  bridgeStatus: NativeBridgeStatus;
  onChangeTheme: (theme: ThemeVariant) => void;
  onResetAll: () => void;
}

export function SettingsView({
  settings,
  deviceInfo,
  refreshRateHz,
  bridgeStatus,
  onChangeTheme,
  onResetAll,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const themes: Array<{ id: ThemeVariant; label: string; desc: string; swatch: string }> = [
    { id: 'oled', label: 'Negro puro OLED', desc: 'Fondo #000000 con bordes sutiles.', swatch: '#000000' },
    { id: 'graphite', label: 'Grafito oscuro', desc: 'Contraste ligeramente más suave (#09090B).', swatch: '#09090B' },
    { id: 'crimson', label: 'Obsidiana roja', desc: 'Matiz oscuro con líneas en rojo intenso.', swatch: '#140608' },
  ];

  const rows = [
    { label: 'Plataforma detectada', value: bridgeStatus.isNativeApp ? `Android ${bridgeStatus.androidVersion ?? ''}` : deviceInfo.platform },
    {
      label: 'Dispositivo / Modelo',
      value: bridgeStatus.isNativeApp
        ? `${bridgeStatus.deviceManufacturer ?? ''} ${bridgeStatus.deviceModel ?? ''}`.trim() || 'Android'
        : deviceInfo.isAndroid
        ? 'Navegador en Android'
        : 'Entorno web de escritorio/móvil',
    },
    { label: 'Resolución de pantalla', value: `${deviceInfo.screenWidth} × ${deviceInfo.screenHeight} px` },
    { label: 'Densidad de píxeles (DPR)', value: `${deviceInfo.pixelRatio.toFixed(2)}×` },
    { label: 'Tasa de refresco estimada', value: refreshRateHz !== null ? `${refreshRateHz} Hz` : 'No medida aún' },
    { label: 'Núcleos de CPU reportados', value: deviceInfo.hardwareConcurrency ? `${deviceInfo.hardwareConcurrency}` : 'No expuesto' },
    { label: 'Memoria aproximada', value: deviceInfo.deviceMemoryGb ? `${deviceInfo.deviceMemoryGb} GB` : 'No expuesta por el navegador' },
    { label: 'Puntos táctiles máximos', value: `${deviceInfo.touchPoints}` },
    {
      label: 'Batería',
      value:
        deviceInfo.batteryLevel !== null
          ? `${deviceInfo.batteryLevel}% ${deviceInfo.batteryCharging ? '(cargando)' : ''}`
          : 'No disponible en este navegador',
    },
    { label: 'Idioma', value: deviceInfo.language },
    { label: 'Almacenamiento local usado', value: `${deviceInfo.storageBytes} bytes` },
  ];

  return (
    <div className="au-enter space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">Ajustes</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Preferencias visuales oscuras, información real del dispositivo y restablecimiento local.
        </p>
      </div>

      {/* Theme Selector */}
      <section className="au-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Tema oscuro</h2>
          <p className="text-xs text-zinc-400">Elige la intensidad del fondo negro manteniendo detalles en rojo.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTheme(t.id)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                settings.theme === t.id
                  ? 'border-[#E11D2E] bg-[#E11D2E]/[0.08]'
                  : 'border-white/10 bg-black/40 hover:border-white/20'
              }`}
            >
              <span
                className="mt-0.5 h-6 w-6 shrink-0 rounded-md border border-white/20"
                style={{ backgroundColor: t.swatch }}
              />
              <div>
                <div className="text-sm font-semibold text-white">{t.label}</div>
                <div className="mt-0.5 text-xs text-zinc-400">{t.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Device Info Table */}
      <section className="au-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Información del dispositivo</h2>
          <p className="text-xs text-zinc-400">Datos obtenidos directamente de las APIs reales del sistema o navegador.</p>
        </div>
        <div className="divide-y divide-white/8">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
              <span className="text-zinc-400">{r.label}</span>
              <span className="font-mono text-zinc-100 tabular-nums">{r.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* App Info + Integrity + Reset */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="au-card rounded-2xl p-5 sm:p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-white">Información de la aplicación</h2>
          <div className="divide-y divide-white/8 text-xs">
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Nombre</span>
              <span className="font-semibold text-white">ALIAN ULTRA</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Versión</span>
              <span className="font-mono text-white">{APP_VERSION}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Entorno de ejecución</span>
              <span className="text-white">{bridgeStatus.isNativeApp ? 'Android Nativo (WebView + Kotlin)' : 'Web / PWA (arquitectura lista para Android Studio)'}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-black/40 p-3 text-xs leading-relaxed text-zinc-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D2E]" />
            <span>
              ALIAN ULTRA no incluye autoaim, macros de disparo, trampas ni modificaciones no autorizadas de Free Fire.
              Solo ofrece gestión local de sensibilidad, perfiles y plantillas nativas legítimas.
            </span>
          </div>
        </div>

        <div className="au-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <h2 className="font-display text-base font-semibold text-white">Restablecer configuración</h2>
            <p className="text-xs leading-relaxed text-zinc-400">
              Elimina todos los perfiles personalizados, ajustes de retícula, paquetes añadidos y preferencias locales
              para volver a los valores de fábrica.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmReset ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E11D2E] px-4 text-xs font-semibold text-white hover:bg-[#F4283A]"
                >
                  Confirmar restablecimiento
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-white/12 px-4 text-xs text-zinc-300 hover:bg-white/[0.06]"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 text-xs font-medium text-zinc-200 hover:border-[#E11D2E]/50 hover:text-[#F4283A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restablecer todo a valores iniciales
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
