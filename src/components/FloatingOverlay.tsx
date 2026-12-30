import { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  GripHorizontal,
  Minimize2,
  Minus,
  Plus,
  Power,
  Share2,
  Sliders,
  Upload,
  X,
} from 'lucide-react';
import { OverlayConfig, ReticleConfig, SensitivityProfile, TouchZone } from '../types/alian';
import { clampAxis, decodeProfileShareCode, encodeProfileShareCode } from '../utils/storage';

interface FloatingOverlayProps {
  overlay: OverlayConfig;
  profile: SensitivityProfile;
  profiles: SensitivityProfile[];
  onChangeOverlay: (next: OverlayConfig) => void;
  onUpdateProfile: (patch: Partial<SensitivityProfile>) => void;
  onSelectProfile: (id: string) => void;
  onImportProfile: (profile: SensitivityProfile) => void;
  onNotify: (msg: string) => void;
}

type OverlayPanelTab = 'sensitivity' | 'reticle' | 'presets';

export function FloatingOverlay({
  overlay,
  profile,
  profiles,
  onChangeOverlay,
  onUpdateProfile,
  onSelectProfile,
  onImportProfile,
  onNotify,
}: FloatingOverlayProps) {
  const [tab, setTab] = useState<OverlayPanelTab>('sensitivity');
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 24, y: 76 });
  const [clock, setClock] = useState<string>(() =>
    new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  );
  const [showImport, setShowImport] = useState(false);
  const [importCode, setImportCode] = useState('');
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(
    null
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const maxX = Math.max(8, window.innerWidth - (overlay.expanded ? 340 : 120));
    const maxY = Math.max(8, window.innerHeight - 64);
    setPos({
      x: Math.max(8, Math.min(maxX, dragRef.current.origX + dx)),
      y: Math.max(8, Math.min(maxY, dragRef.current.origY + dy)),
    });
  };

  const handleDragEnd = (toggleOnTap: boolean) => {
    const wasMoved = dragRef.current?.moved ?? false;
    dragRef.current = null;
    if (toggleOnTap && !wasMoved) {
      onChangeOverlay({ ...overlay, expanded: true });
    }
  };

  const handleCopyShareCode = async () => {
    const code = encodeProfileShareCode(profile);
    try {
      await navigator.clipboard.writeText(code);
      onNotify('Código de preset copiado al portapapeles.');
    } catch {
      onNotify(`Código listo: ${code.slice(0, 24)}…`);
    }
  };

  const handleLoadCode = () => {
    const decoded = decodeProfileShareCode(importCode);
    if (!decoded) {
      onNotify('Código inválido. Verifica que comience con ALIAN-.');
      return;
    }
    onImportProfile(decoded);
    setImportCode('');
    setShowImport(false);
    onNotify(`Preset "${decoded.name}" cargado.`);
  };

  const updateReticle = (patch: Partial<ReticleConfig>) => {
    onChangeOverlay({
      ...overlay,
      reticle: { ...overlay.reticle, ...patch },
    });
  };

  return (
    <>
      {/* Optional visual alignment reticle overlay */}
      {overlay.reticle.enabled && (
        <div
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
          aria-hidden="true"
        >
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
              <div className="relative" style={{ width: overlay.reticle.size * 2 + 8, height: overlay.reticle.size * 2 + 8 }}>
                {overlay.reticle.style === 'cross' && (
                  <span
                    className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full"
                    style={{
                      width: overlay.reticle.thickness,
                      height: overlay.reticle.size - overlay.reticle.gap,
                      backgroundColor: overlay.reticle.color,
                    }}
                  />
                )}
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
                  style={{
                    width: overlay.reticle.thickness,
                    height: overlay.reticle.size - overlay.reticle.gap,
                    backgroundColor: overlay.reticle.color,
                  }}
                />
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    height: overlay.reticle.thickness,
                    width: overlay.reticle.size - overlay.reticle.gap,
                    backgroundColor: overlay.reticle.color,
                  }}
                />
                <span
                  className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    height: overlay.reticle.thickness,
                    width: overlay.reticle.size - overlay.reticle.gap,
                    backgroundColor: overlay.reticle.color,
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Draggable Floating Overlay Panel */}
      {overlay.enabled && (
        <div
          className="fixed z-50"
          style={{
            left: pos.x,
            top: pos.y,
            opacity: overlay.compactOpacity,
          }}
        >
          {!overlay.expanded ? (
            <button
              type="button"
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={() => handleDragEnd(true)}
              className="flex min-h-[44px] touch-none items-center gap-2 rounded-full border border-[#E11D2E]/60 bg-[#0A0A0D]/95 px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_30px_rgba(0,0,0,0.75)] backdrop-blur-md transition-transform active:scale-95"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-[#E11D2E]" />
              <span className="font-display tracking-wide">ALIAN</span>
              <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                {profile.axisX.toFixed(2)}/{profile.axisY.toFixed(2)}
              </span>
            </button>
          ) : (
            <div className="w-[320px] max-w-[calc(100vw-16px)] overflow-hidden rounded-2xl border border-white/15 bg-[#09090C]/95 shadow-[0_18px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:w-[440px]">
              {/* Draggable Header Bar */}
              <div
                onPointerDown={handleDragStart}
                onPointerMove={handleDragMove}
                onPointerUp={() => handleDragEnd(false)}
                className="flex touch-none items-center justify-between gap-2 border-b border-white/10 bg-[#101014] px-3.5 py-2.5 cursor-grab active:cursor-grabbing select-none"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <GripHorizontal className="h-4 w-4 text-zinc-500 shrink-0" />
                  <span className="font-display text-sm font-bold text-white whitespace-nowrap">
                    ALIAN <span className="text-[#E11D2E]">ULTRA</span>
                  </span>
                  <span className="text-[11px] text-zinc-500 truncate">Menú flotante</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="mr-1 font-mono text-[11px] text-zinc-400 tabular-nums">{clock}</span>
                  <button
                    type="button"
                    aria-label="Minimizar menú flotante"
                    onClick={() => onChangeOverlay({ ...overlay, expanded: false })}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Cerrar menú flotante"
                    onClick={() => onChangeOverlay({ ...overlay, enabled: false })}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-[#E11D2E]/20 hover:text-[#F4283A]"
                  >
                    <Power className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick action tabs */}
              <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-black/40 p-1.5">
                <button
                  type="button"
                  onClick={() => setTab('sensitivity')}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    tab === 'sensitivity'
                      ? 'bg-[#E11D2E] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Sensibilidad
                </button>
                <button
                  type="button"
                  onClick={() => setTab('reticle')}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    tab === 'reticle'
                      ? 'bg-[#E11D2E] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  Mira visual
                </button>
                <button
                  type="button"
                  onClick={() => setTab('presets')}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    tab === 'presets'
                      ? 'bg-[#E11D2E] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Presets
                </button>
              </div>

              {/* Panel Body */}
              <div className="p-3.5 space-y-3.5">
                {tab === 'sensitivity' && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-zinc-300">Sensibilidad global</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={profile.globalEnabled}
                        onClick={() => onUpdateProfile({ globalEnabled: !profile.globalEnabled })}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          profile.globalEnabled ? 'bg-[#E11D2E]' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                            profile.globalEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Eje Y */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Sensibilidad Y</span>
                        <span className="font-mono font-semibold tabular-nums text-white">
                          {profile.axisY.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Reducir Y"
                          onClick={() => onUpdateProfile({ axisY: clampAxis(profile.axisY - 0.05) })}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/10"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="range"
                          min={0.1}
                          max={4}
                          step={0.05}
                          value={profile.axisY}
                          onChange={(e) => onUpdateProfile({ axisY: clampAxis(parseFloat(e.target.value)) })}
                          className="au-slider"
                        />
                        <button
                          type="button"
                          aria-label="Aumentar Y"
                          onClick={() => onUpdateProfile({ axisY: clampAxis(profile.axisY + 0.05) })}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/10"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Eje X */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Sensibilidad X</span>
                        <span className="font-mono font-semibold tabular-nums text-white">
                          {profile.axisX.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Reducir X"
                          onClick={() => onUpdateProfile({ axisX: clampAxis(profile.axisX - 0.05) })}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/10"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="range"
                          min={0.1}
                          max={4}
                          step={0.05}
                          value={profile.axisX}
                          onChange={(e) => onUpdateProfile({ axisX: clampAxis(parseFloat(e.target.value)) })}
                          className="au-slider"
                        />
                        <button
                          type="button"
                          aria-label="Aumentar X"
                          onClick={() => onUpdateProfile({ axisX: clampAxis(profile.axisX + 0.05) })}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/10"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Zone selector matching video */}
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-black/60 p-1">
                      {(['left', 'all', 'right'] as TouchZone[]).map((z) => (
                        <button
                          key={z}
                          type="button"
                          onClick={() => onUpdateProfile({ zone: z })}
                          className={`min-h-[34px] rounded-md text-xs font-medium transition-colors ${
                            profile.zone === z ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {z === 'left' ? 'Izquierda' : z === 'all' ? 'Todos' : 'Derecha'}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {tab === 'reticle' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-300">Retícula central de referencia</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={overlay.reticle.enabled}
                        onClick={() => updateReticle({ enabled: !overlay.reticle.enabled })}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          overlay.reticle.enabled ? 'bg-[#E11D2E]' : 'bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                            overlay.reticle.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['cross', 'dot', 'circle', 't-shape'] as const).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => updateReticle({ style })}
                          className={`min-h-[34px] rounded-lg border text-xs font-medium transition-colors ${
                            overlay.reticle.style === style
                              ? 'border-[#E11D2E] bg-[#E11D2E]/15 text-white'
                              : 'border-white/10 bg-black/40 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {style === 'cross'
                            ? 'Cruz'
                            : style === 'dot'
                            ? 'Punto'
                            : style === 'circle'
                            ? 'Círculo'
                            : 'Tipo T'}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-zinc-400">Color</span>
                      <div className="flex items-center gap-2">
                        {(['#e11d2e', '#ffffff', '#22c55e', '#38bdf8', '#f59e0b'] as const).map((color) => (
                          <button
                            key={color}
                            type="button"
                            aria-label={`Color ${color}`}
                            onClick={() => updateReticle({ color })}
                            className={`h-6 w-6 rounded-full border-2 transition-transform ${
                              overlay.reticle.color === color ? 'scale-110 border-white' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">Tamaño</span>
                        <span className="font-mono text-white tabular-nums">{overlay.reticle.size} px</span>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={32}
                        step={1}
                        value={overlay.reticle.size}
                        onChange={(e) => updateReticle({ size: parseInt(e.target.value, 10) })}
                        className="au-slider"
                      />
                    </div>
                  </div>
                )}

                {tab === 'presets' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {profiles.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onSelectProfile(p.id)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            p.id === profile.id
                              ? 'border-[#E11D2E] bg-[#E11D2E]/15 text-white'
                              : 'border-white/10 bg-black/40 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleCopyShareCode}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-white hover:bg-white/10"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Compartir
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowImport((prev) => !prev)}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-white hover:bg-white/10"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Cargar código
                      </button>
                    </div>

                    {showImport && (
                      <div className="space-y-2 rounded-lg border border-white/10 bg-black/60 p-2.5">
                        <div className="flex items-center justify-between text-[11px] text-zinc-400">
                          <span>Pega tu código ALIAN-…</span>
                          <button
                            type="button"
                            onClick={() => setShowImport(false)}
                            className="text-zinc-500 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={importCode}
                          onChange={(e) => setImportCode(e.target.value)}
                          placeholder="ALIAN-eyJ..."
                          className="w-full rounded-md border border-white/10 bg-[#0D0D11] px-2.5 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E11D2E] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleLoadCode}
                          className="w-full rounded-md bg-[#E11D2E] py-1.5 text-xs font-semibold text-white hover:bg-[#F4283A]"
                        >
                          Aplicar preset
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="border-t border-white/10 pt-2.5 text-[11px] text-zinc-500">
                  Vista previa local dentro de la app. Sobre Free Fire funciona mediante la APK Android con permiso{' '}
                  <span className="font-mono text-zinc-400">SYSTEM_ALERT_WINDOW</span>.
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
