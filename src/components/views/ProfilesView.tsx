import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Pencil,
  Plus,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { SensitivityProfile } from '../../types/alian';
import {
  clampAxis,
  decodeProfileShareCode,
  downloadTextFile,
  encodeProfileShareCode,
} from '../../utils/storage';

interface ProfilesViewProps {
  profiles: SensitivityProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (profile: SensitivityProfile) => void;
  onUpdateProfileById: (id: string, patch: Partial<SensitivityProfile>) => void;
  onDuplicateProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onImportProfilesBulk: (list: SensitivityProfile[]) => void;
  onNotify: (msg: string) => void;
}

export function ProfilesView({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfileById,
  onDuplicateProfile,
  onDeleteProfile,
  onImportProfilesBulk,
  onNotify,
}: ProfilesViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    description: string;
    axisX: number;
    axisY: number;
    dpiReference: number;
    targetPackage: string;
  }>({
    name: '',
    description: '',
    axisX: 1.0,
    axisY: 1.0,
    dpiReference: 411,
    targetPackage: 'com.dts.freefireth',
  });
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startEdit = (p: SensitivityProfile) => {
    setEditingId(p.id);
    setEditDraft({
      name: p.name,
      description: p.description,
      axisX: p.axisX,
      axisY: p.axisY,
      dpiReference: p.dpiReference,
      targetPackage: p.targetPackage,
    });
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (!editDraft.name.trim()) {
      onNotify('El nombre no puede estar vacío.');
      return;
    }
    onUpdateProfileById(editingId, {
      name: editDraft.name.trim(),
      description: editDraft.description.trim(),
      axisX: clampAxis(editDraft.axisX),
      axisY: clampAxis(editDraft.axisY),
      dpiReference: Math.max(120, Math.min(1200, Math.round(editDraft.dpiReference))),
      targetPackage: editDraft.targetPackage.trim() || 'com.dts.freefireth',
      updatedAt: new Date().toISOString(),
    });
    setEditingId(null);
    onNotify('Perfil actualizado.');
  };

  const handleCreateBlank = () => {
    const nextIndex = profiles.length + 1;
    const fresh: SensitivityProfile = {
      id: `profile-${Date.now()}`,
      name: `Perfil ${nextIndex}`,
      description: 'Nuevo perfil independiente guardado en este dispositivo.',
      mode: 'custom',
      globalEnabled: true,
      axisX: 1.0,
      axisY: 1.0,
      zone: 'all',
      dpiReference: 411,
      targetPackage: 'com.dts.freefireth',
      updatedAt: new Date().toISOString(),
    };
    onCreateProfile(fresh);
    startEdit(fresh);
    onNotify(`${fresh.name} creado.`);
  };

  const handleExportJson = () => {
    const json = JSON.stringify({ app: 'ALIAN ULTRA', version: '1.0.0', profiles }, null, 2);
    downloadTextFile('alian-ultra-perfiles.json', json, 'application/json;charset=utf-8');
    onNotify('Perfiles exportados en alian-ultra-perfiles.json.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { profiles?: SensitivityProfile[] } | SensitivityProfile[];
      const incoming = Array.isArray(parsed) ? parsed : parsed.profiles;
      if (!Array.isArray(incoming) || incoming.length === 0) {
        onNotify('El archivo JSON no contiene perfiles válidos.');
        return;
      }
      const sanitized: SensitivityProfile[] = incoming.map((item, idx) => ({
        id: `imp-${Date.now()}-${idx}`,
        name: String(item.name ?? `Perfil importado ${idx + 1}`).slice(0, 48),
        description: String(item.description ?? 'Importado desde archivo JSON.'),
        mode: item.mode === 'normal' || item.mode === 'iphone' || item.mode === 'custom' ? item.mode : 'custom',
        globalEnabled: item.globalEnabled !== false,
        axisX: clampAxis(Number(item.axisX)),
        axisY: clampAxis(Number(item.axisY)),
        zone: item.zone === 'left' || item.zone === 'right' || item.zone === 'all' ? item.zone : 'all',
        dpiReference: Math.max(120, Math.min(1200, Math.round(Number(item.dpiReference) || 411))),
        targetPackage:
          typeof item.targetPackage === 'string' && item.targetPackage.includes('.')
            ? item.targetPackage
            : 'com.dts.freefireth',
        updatedAt: new Date().toISOString(),
      }));
      onImportProfilesBulk(sanitized);
      onNotify(`${sanitized.length} perfil(es) importado(s).`);
    } catch {
      onNotify('No se pudo leer el archivo JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const handleCopyCode = async (p: SensitivityProfile) => {
    const code = encodeProfileShareCode(p);
    try {
      await navigator.clipboard.writeText(code);
      onNotify(`Código de "${p.name}" copiado.`);
    } catch {
      onNotify(`Código generado: ${code.slice(0, 26)}…`);
    }
  };

  const handleImportCode = () => {
    const decoded = decodeProfileShareCode(shareCodeInput);
    if (!decoded) {
      onNotify('Código inválido. Usa un código generado con ALIAN ULTRA.');
      return;
    }
    onCreateProfile(decoded);
    onSelectProfile(decoded.id);
    setShareCodeInput('');
    onNotify(`Preset "${decoded.name}" importado y activado.`);
  };

  return (
    <div className="au-enter space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">Administrador de perfiles</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Administra tus configuraciones independientes y compártelas mediante JSON o código ALIAN.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCreateBlank}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#E11D2E] px-4 text-xs font-semibold text-white hover:bg-[#F4283A] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Nuevo perfil
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      {/* Import by code bar */}
      <div className="au-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="share-code-import" className="sr-only">
            Código de preset ALIAN
          </label>
          <input
            id="share-code-import"
            type="text"
            value={shareCodeInput}
            onChange={(e) => setShareCodeInput(e.target.value)}
            placeholder="Pega un código ALIAN-... para cargar un perfil compartido"
            className="min-h-[42px] w-full rounded-xl border border-white/10 bg-black px-3.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E11D2E] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleImportCode}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap"
        >
          <Upload className="h-3.5 w-3.5" />
          Cargar código
        </button>
      </div>

      {/* Profile cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {profiles.map((p) => {
          const isActive = p.id === activeProfileId;
          const isEditing = editingId === p.id;
          return (
            <div
              key={p.id}
              className={`au-card flex flex-col justify-between rounded-2xl p-5 transition-colors ${
                isActive ? 'border-[#E11D2E]/55' : 'hover:border-white/20'
              }`}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editDraft.name}
                    onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                    className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 text-sm font-semibold text-white focus:border-[#E11D2E] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={editDraft.description}
                    onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                    className="w-full rounded-lg border border-white/12 bg-black px-3 py-2 text-xs text-zinc-300 focus:border-[#E11D2E] focus:outline-none"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-[11px] text-zinc-400">
                      Eje X
                      <input
                        type="number"
                        step={0.05}
                        min={0.1}
                        max={4}
                        value={editDraft.axisX}
                        onChange={(e) => setEditDraft({ ...editDraft, axisX: parseFloat(e.target.value) })}
                        className="mt-1 w-full rounded-lg border border-white/12 bg-black px-2 py-1.5 font-mono text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-zinc-400">
                      Eje Y
                      <input
                        type="number"
                        step={0.05}
                        min={0.1}
                        max={4}
                        value={editDraft.axisY}
                        onChange={(e) => setEditDraft({ ...editDraft, axisY: parseFloat(e.target.value) })}
                        className="mt-1 w-full rounded-lg border border-white/12 bg-black px-2 py-1.5 font-mono text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-zinc-400">
                      DPI ref.
                      <input
                        type="number"
                        value={editDraft.dpiReference}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, dpiReference: parseInt(e.target.value, 10) || 411 })
                        }
                        className="mt-1 w-full rounded-lg border border-white/12 bg-black px-2 py-1.5 font-mono text-xs text-white"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={editDraft.targetPackage}
                    onChange={(e) => setEditDraft({ ...editDraft, targetPackage: e.target.value })}
                    className="w-full rounded-lg border border-white/12 bg-black px-3 py-1.5 font-mono text-xs text-zinc-300"
                    placeholder="com.dts.freefireth"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="flex-1 rounded-lg bg-[#E11D2E] py-2 text-xs font-semibold text-white hover:bg-[#F4283A]"
                    >
                      Guardar cambios
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-white/12 px-3 py-2 text-xs text-zinc-300 hover:bg-white/[0.06]"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-semibold text-white">{p.name}</h2>
                        <div className="mt-0.5 text-[11px] text-zinc-500">
                          {isActive ? 'Activo' : 'Guardado'} ·{' '}
                          {p.zone === 'all' ? 'Todos' : p.zone === 'left' ? 'Izquierda' : 'Derecha'} · DPI{' '}
                          <span className="font-mono tabular-nums">{p.dpiReference}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProfile(p.id)}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium transition-colors shrink-0 ${
                          isActive
                            ? 'bg-[#E11D2E]/15 text-[#F4283A]'
                            : 'border border-white/12 text-zinc-300 hover:bg-white/[0.06]'
                        }`}
                      >
                        {isActive && <Check className="h-3.5 w-3.5" />}
                        {isActive ? 'En uso' : 'Activar'}
                      </button>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">{p.description}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-white/8 bg-black/50 px-3 py-2.5">
                        <div className="text-[11px] text-zinc-500">Eje X</div>
                        <div className="font-mono text-lg font-semibold tabular-nums text-white">
                          {p.axisX.toFixed(2)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-black/50 px-3 py-2.5">
                        <div className="text-[11px] text-zinc-500">Eje Y</div>
                        <div className="font-mono text-lg font-semibold tabular-nums text-[#F4283A]">
                          {p.axisY.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 truncate font-mono text-[11px] text-zinc-500">{p.targetPackage}</div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-3.5">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProfile(p.id)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Duplicar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(p)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Código
                    </button>
                    {profiles.length > 1 && (
                      <>
                        {confirmDeleteId === p.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProfile(p.id);
                              setConfirmDeleteId(null);
                            }}
                            className="ml-auto inline-flex min-h-[36px] items-center rounded-lg bg-[#E11D2E] px-2.5 text-xs font-semibold text-white"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Eliminar ${p.name}`}
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-500 hover:border-[#E11D2E]/40 hover:text-[#F4283A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
