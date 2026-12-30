import { Crosshair, ExternalLink, Layers, Play, ShieldAlert, Square } from 'lucide-react';
import { AppSettings, NativeBridgeStatus, OverlayConfig, ReticleConfig, SensitivityProfile } from '../../types/alian';
import {
  launchAndroidPackage,
  requestOverlayPermissionNative,
  startNativeOverlay,
  stopNativeOverlay,
} from '../../utils/nativeBridge';

interface OverlayViewProps {
  settings: AppSettings;
  profile: SensitivityProfile;
  bridgeStatus: NativeBridgeStatus;
  onChangeOverlay: (next: OverlayConfig) => void;
  onNotify: (msg: string) => void;
}

export function OverlayView({
  settings,
  profile,
  bridgeStatus,
  onChangeOverlay,
  onNotify,
}: OverlayViewProps) {
  const { overlay } = settings;

  const updateReticle = (patch: Partial<ReticleConfig>) => {
    onChangeOverlay({
      ...overlay,
      reticle: { ...overlay.reticle, ...patch },
    });
  };

  const handleToggleFloating = () => {
    const nextEnabled = !overlay.enabled;
    onChangeOverlay({ ...overlay, enabled: nextEnabled, expanded: true });
    if (bridgeStatus.isNativeApp) {
      if (nextEnabled) {
        const started = startNativeOverlay(profile);
        if (!started) {
          onNotify('Concede primero el permiso de superposición en Android.');
        } else {
          onNotify('Servicio flotante nativo iniciado.');
        }
      } else {
        stopNativeOverlay();
        onNotify('Servicio flotante nativo detenido.');
      }
    } else {
      onNotify(
        nextEnabled
          ? 'Menú flotante activado sobre esta app. Arrástralo desde su barra superior.'
          : 'Menú flotante ocultado.'
      );
    }
  };

  const handleGrantPermission = () => {
    if (bridgeStatus.isNativeApp) {
      const opened = requestOverlayPermissionNative();
      onNotify(
        opened
          ? 'Abriendo ajustes de “Mostrar sobre otras aplicaciones”…'
          : 'No se pudo abrir el ajuste de superposición.'
      );
    } else {
      onNotify('En Android Studio compila FloatingOverlayService.kt para solicitar SYSTEM_ALERT_WINDOW.');
    }
  };

  return (
    <div className="au-enter space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">Menú flotante (Overlay)</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Controla la superposición flotante arrastrable y la retícula visual de referencia.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleFloating}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors whitespace-nowrap ${
            overlay.enabled
              ? 'border border-white/15 bg-white/[0.06] text-white hover:bg-white/10'
              : 'bg-[#E11D2E] text-white hover:bg-[#F4283A]'
          }`}
        >
          {overlay.enabled ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {overlay.enabled ? 'Detener menú flotante' : 'Activar menú flotante'}
        </button>
      </div>

      {/* Android SYSTEM_ALERT_WINDOW Permission Card */}
      <section className="au-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E11D2E]/35 bg-[#E11D2E]/12 text-[#F4283A]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Permiso de superposición requerido (Android)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Para ver el menú flotante <span className="text-zinc-200">encima de Free Fire y otras aplicaciones</span>,
                Android exige tu autorización manual en <span className="font-mono text-zinc-300">SYSTEM_ALERT_WINDOW</span>.
                Estado actual:{' '}
                <span className="font-semibold text-white">
                  {bridgeStatus.isNativeApp
                    ? bridgeStatus.overlayPermissionGranted
                      ? 'Concedido'
                      : 'Pendiente de autorización'
                    : 'Entorno web (vista previa dentro de esta app)'}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGrantPermission}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-black hover:bg-zinc-200 whitespace-nowrap"
            >
              Conceder permiso
            </button>
            <button
              type="button"
              onClick={() => {
                const mode = launchAndroidPackage(settings.selectedPackage);
                onNotify(
                  mode === 'native'
                    ? `Abriendo ${settings.selectedPackage}…`
                    : `Intent enviado para ${settings.selectedPackage}.`
                );
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Abrir juego elegido
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Floating Bar Settings */}
        <section className="au-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-[#E11D2E]" />
            <h2 className="font-display text-base font-semibold text-white">Apariencia del menú flotante</h2>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300">Opacidad de la ventana</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {Math.round(overlay.compactOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.55}
              max={1}
              step={0.02}
              value={overlay.compactOpacity}
              onChange={(e) => onChangeOverlay({ ...overlay, compactOpacity: parseFloat(e.target.value) })}
              className="au-slider"
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/8 pt-4">
            <div>
              <div className="text-sm font-medium text-white">Modo expandido por defecto</div>
              <div className="text-xs text-zinc-400">Alterna entre burbuja compacta y barra horizontal completa.</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={overlay.expanded}
              onClick={() => onChangeOverlay({ ...overlay, expanded: !overlay.expanded })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                overlay.expanded ? 'bg-[#E11D2E]' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                  overlay.expanded ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="rounded-xl border border-white/8 bg-black/50 p-3.5 text-xs leading-relaxed text-zinc-400">
            El panel flotante sincroniza en vivo los ejes X/Y, la zona táctil y el código de preset con el perfil{' '}
            <span className="font-semibold text-white">{profile.name}</span>.
          </div>
        </section>

        {/* Visual Alignment Reticle */}
        <section className="au-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Crosshair className="h-4 w-4 text-[#E11D2E]" />
              <h2 className="font-display text-base font-semibold text-white">Retícula visual central</h2>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={overlay.reticle.enabled}
              onClick={() => updateReticle({ enabled: !overlay.reticle.enabled })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                overlay.reticle.enabled ? 'bg-[#E11D2E]' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                  overlay.reticle.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Preview Box */}
          <div className="relative flex h-28 items-center justify-center rounded-xl border border-white/8 bg-[#050507]">
            <div style={{ opacity: overlay.reticle.opacity }}>
              {overlay.reticle.style === 'dot' && (
                <div
                  className="rounded-full"
                  style={{
                    width: Math.max(4, overlay.reticle.thickness * 2.5),
                    height: Math.max(4, overlay.reticle.thickness * 2.5),
                    backgroundColor: overlay.reticle.color,
                  }}
                />
              )}
              {overlay.reticle.style === 'circle' && (
                <div
                  className="rounded-full"
                  style={{
                    width: overlay.reticle.size * 2,
                    height: overlay.reticle.size * 2,
                    border: `${overlay.reticle.thickness}px solid ${overlay.reticle.color}`,
                  }}
                />
              )}
              {(overlay.reticle.style === 'cross' || overlay.reticle.style === 't-shape') && (
                <div
                  className="relative"
                  style={{ width: overlay.reticle.size * 2 + 8, height: overlay.reticle.size * 2 + 8 }}
                >
                  {overlay.reticle.style === 'cross' && (
                    <span
                      className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full"
                      style={{
                        width: overlay.reticle.thickness,
                        height: Math.max(2, overlay.reticle.size - overlay.reticle.gap),
                        backgroundColor: overlay.reticle.color,
                      }}
                    />
                  )}
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
                    style={{
                      width: overlay.reticle.thickness,
                      height: Math.max(2, overlay.reticle.size - overlay.reticle.gap),
                      backgroundColor: overlay.reticle.color,
                    }}
                  />
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      height: overlay.reticle.thickness,
                      width: Math.max(2, overlay.reticle.size - overlay.reticle.gap),
                      backgroundColor: overlay.reticle.color,
                    }}
                  />
                  <span
                    className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      height: overlay.reticle.thickness,
                      width: Math.max(2, overlay.reticle.size - overlay.reticle.gap),
                      backgroundColor: overlay.reticle.color,
                    }}
                  />
                </div>
              )}
            </div>
            <span className="absolute bottom-2 right-3 text-[11px] text-zinc-600">Vista previa</span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {(['cross', 'dot', 'circle', 't-shape'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => updateReticle({ style })}
                className={`min-h-[36px] rounded-lg border text-xs font-medium transition-colors ${
                  overlay.reticle.style === style
                    ? 'border-[#E11D2E] bg-[#E11D2E]/15 text-white'
                    : 'border-white/10 bg-black/40 text-zinc-400 hover:text-white'
                }`}
              >
                {style === 'cross' ? 'Cruz' : style === 'dot' ? 'Punto' : style === 'circle' ? 'Círculo' : 'Tipo T'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Tamaño</span>
                <span className="font-mono text-white tabular-nums">{overlay.reticle.size} px</span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                value={overlay.reticle.size}
                onChange={(e) => updateReticle({ size: parseInt(e.target.value, 10) })}
                className="au-slider"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Grosor</span>
                <span className="font-mono text-white tabular-nums">{overlay.reticle.thickness} px</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={overlay.reticle.thickness}
                onChange={(e) => updateReticle({ thickness: parseInt(e.target.value, 10) })}
                className="au-slider"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Color de retícula</span>
            <div className="flex items-center gap-2">
              {(['#e11d2e', '#ffffff', '#22c55e', '#38bdf8', '#f59e0b'] as const).map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Elegir color ${color}`}
                  onClick={() => updateReticle({ color })}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    overlay.reticle.color === color ? 'scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
