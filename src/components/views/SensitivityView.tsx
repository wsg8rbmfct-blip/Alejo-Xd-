import { useState } from 'react';
import { Copy, Minus, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { MODE_PRESETS } from '../../data/defaults';
import { PresetMode, SensitivityProfile, TouchZone } from '../../types/alian';
import { clampAxis } from '../../utils/storage';
import { TouchPad } from '../TouchPad';

interface SensitivityViewProps {
  profile: SensitivityProfile;
  profiles: SensitivityProfile[];
  onSelectProfile: (id: string) => void;
  onUpdateProfile: (patch: Partial<SensitivityProfile>) => void;
  onSaveAsNewProfile: (name: string) => void;
  onDuplicateProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onResetProfile: () => void;
  onNotify: (msg: string) => void;
}

export function SensitivityView({
  profile,
  profiles,
  onSelectProfile,
  onUpdateProfile,
  onSaveAsNewProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onResetProfile,
  onNotify,
}: SensitivityViewProps) {
  const [newName, setNewName] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const handleModeChange = (mode: PresetMode) => {
    const preset = MODE_PRESETS[mode];
    onUpdateProfile({
      mode,
      axisX: mode === 'custom' ? profile.axisX : preset.axisX,
      axisY: mode === 'custom' ? profile.axisY : preset.axisY,
    });
    onNotify(`Modo "${preset.label}" aplicado.`);
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      onNotify('Escribe un nombre para el nuevo perfil.');
      return;
    }
    onSaveAsNewProfile(trimmed);
    setNewName('');
    setShowNewForm(false);
  };

  return (
    <div className="au-enter space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">Sistema de sensibilidad X / Y</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Ajusta ambos ejes con precisión, prueba el escalado en tiempo real y guarda tus valores localmente.
          </p>
        </div>

        {/* Active profile quick switcher */}
        <div className="flex items-center gap-2">
          <label htmlFor="profile-select" className="text-xs text-zinc-400 whitespace-nowrap">
            Perfil activo
          </label>
          <select
            id="profile-select"
            value={profile.id}
            onChange={(e) => onSelectProfile(e.target.value)}
            className="min-h-[40px] rounded-xl border border-white/12 bg-[#0E0E12] px-3 py-1.5 text-sm font-medium text-white focus:border-[#E11D2E] focus:outline-none"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Left: Sliders & Exact Inputs */}
        <div className="au-card rounded-2xl p-5 sm:p-6 space-y-6 lg:col-span-7">
          {/* Mode selector inspired by video */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">Curva de referencia</span>
              <span className="text-xs text-zinc-500">{MODE_PRESETS[profile.mode].description}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/60 p-1">
              {(['normal', 'iphone', 'custom'] as PresetMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleModeChange(mode)}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    profile.mode === mode
                      ? 'bg-[#E11D2E] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {MODE_PRESETS[mode].label}
                </button>
              ))}
            </div>
          </div>

          {/* Global Sensitivity switch */}
          <div className="flex items-center justify-between gap-4 border-y border-white/8 py-4">
            <div>
              <div className="text-sm font-semibold text-white">Sensibilidad global</div>
              <div className="text-xs text-zinc-400">
                Activa o pausa el multiplicador X/Y para este perfil.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.globalEnabled}
              onClick={() => onUpdateProfile({ globalEnabled: !profile.globalEnabled })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                profile.globalEnabled ? 'bg-[#E11D2E]' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                  profile.globalEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Eje X */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Eje X (Horizontal)</h2>
                <p className="text-xs text-zinc-500">Rango 0.10 – 4.00 · Paso fino de 0.05</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  aria-label="Valor numérico Eje X"
                  min={0.1}
                  max={4.0}
                  step={0.05}
                  value={profile.axisX}
                  onChange={(e) => onUpdateProfile({ axisX: clampAxis(parseFloat(e.target.value)), mode: 'custom' })}
                  className="w-24 rounded-lg border border-white/12 bg-black px-3 py-2 text-right font-mono text-sm font-semibold tabular-nums text-white focus:border-[#E11D2E] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Disminuir Eje X"
                onClick={() => onUpdateProfile({ axisX: clampAxis(profile.axisX - 0.05), mode: 'custom' })}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={0.1}
                max={4.0}
                step={0.05}
                value={profile.axisX}
                onChange={(e) => onUpdateProfile({ axisX: clampAxis(parseFloat(e.target.value)), mode: 'custom' })}
                className="au-slider"
              />
              <button
                type="button"
                aria-label="Aumentar Eje X"
                onClick={() => onUpdateProfile({ axisX: clampAxis(profile.axisX + 0.05), mode: 'custom' })}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Eje Y */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Eje Y (Vertical)</h2>
                <p className="text-xs text-zinc-500">Rango 0.10 – 4.00 · Paso fino de 0.05</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  aria-label="Valor numérico Eje Y"
                  min={0.1}
                  max={4.0}
                  step={0.05}
                  value={profile.axisY}
                  onChange={(e) => onUpdateProfile({ axisY: clampAxis(parseFloat(e.target.value)), mode: 'custom' })}
                  className="w-24 rounded-lg border border-white/12 bg-black px-3 py-2 text-right font-mono text-sm font-semibold tabular-nums text-white focus:border-[#E11D2E] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Disminuir Eje Y"
                onClick={() => onUpdateProfile({ axisY: clampAxis(profile.axisY - 0.05), mode: 'custom' })}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={0.1}
                max={4.0}
                step={0.05}
                value={profile.axisY}
                onChange={(e) => onUpdateProfile({ axisY: clampAxis(parseFloat(e.target.value)), mode: 'custom' })}
                className="au-slider"
              />
              <button
                type="button"
                aria-label="Aumentar Eje Y"
                onClick={() => onUpdateProfile({ axisY: clampAxis(profile.axisY + 0.05), mode: 'custom' })}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Zone & DPI Reference */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/8 pt-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="text-xs font-medium text-zinc-300">Zona de pantalla</span>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/60 p-1">
                {(['left', 'all', 'right'] as TouchZone[]).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onUpdateProfile({ zone: z })}
                    className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                      profile.zone === z ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {z === 'left' ? 'Izquierda' : z === 'all' ? 'Todos' : 'Derecha'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="dpi-ref" className="block text-xs font-medium text-zinc-300">
                DPI de referencia (informativo)
              </label>
              <input
                id="dpi-ref"
                type="number"
                min={120}
                max={1200}
                value={profile.dpiReference}
                onChange={(e) =>
                  onUpdateProfile({
                    dpiReference: Math.max(120, Math.min(1200, parseInt(e.target.value, 10) || 411)),
                  })
                }
                className="min-h-[42px] w-full rounded-xl border border-white/12 bg-black px-3 font-mono text-sm tabular-nums text-white focus:border-[#E11D2E] focus:outline-none"
              />
            </div>
          </div>

          {/* Save / Reset / Duplicate / Delete Actions */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/8 pt-4">
            <button
              type="button"
              onClick={() => onNotify(`Configuración guardada localmente en "${profile.name}".`)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E11D2E] px-4 text-xs font-semibold text-white hover:bg-[#F4283A]"
            >
              <Save className="h-3.5 w-3.5" />
              Guardar configuración
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
            >
              Guardar como nuevo
            </button>
            <button
              type="button"
              onClick={() => onDuplicateProfile(profile.id)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicar
            </button>
            <button
              type="button"
              onClick={onResetProfile}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restablecer
            </button>
            {profiles.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteProfile(profile.id)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/10 px-3.5 text-xs font-medium text-zinc-400 hover:border-[#E11D2E]/40 hover:text-[#F4283A]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar
              </button>
            )}
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateProfile}
              className="flex flex-col gap-2 rounded-xl border border-white/10 bg-black/60 p-3 sm:flex-row"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nombre del nuevo perfil"
                className="flex-1 rounded-lg border border-white/10 bg-[#0E0E12] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#E11D2E] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-white px-4 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                Crear perfil
              </button>
            </form>
          )}
        </div>

        {/* Right: Interactive Touch Visualizer */}
        <div className="au-card rounded-2xl p-5 sm:p-6 lg:col-span-5 space-y-4">
          <TouchPad
            axisX={profile.axisX}
            axisY={profile.axisY}
            zone={profile.zone}
            globalEnabled={profile.globalEnabled}
          />
          <div className="border-t border-white/8 pt-4 text-xs leading-relaxed text-zinc-500">
            Este pad calcula la transformación matemática exacta de tus valores X/Y en el navegador. Los valores se
            almacenan localmente y no modifican archivos ni memoria de Free Fire.
          </div>
        </div>
      </div>
    </div>
  );
}
