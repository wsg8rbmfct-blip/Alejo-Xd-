import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Shield,
  Terminal,
  Wifi,
} from 'lucide-react';
import { ADB_ERRORS } from '../../data/defaults';
import { KOTLIN_TEMPLATES } from '../../data/kotlinTemplates';
import { NativeBridgeStatus } from '../../types/alian';
import { openDeveloperSettingsNative, openShizukuNative } from '../../utils/nativeBridge';
import { downloadTextFile } from '../../utils/storage';

interface NativeBridgeViewProps {
  bridgeStatus: NativeBridgeStatus;
  onRefreshBridge: () => void;
  onNotify: (msg: string) => void;
}

type IntegrationTab = 'shizuku' | 'adb' | 'kotlin';

export function NativeBridgeView({ bridgeStatus, onRefreshBridge, onNotify }: NativeBridgeViewProps) {
  const [subTab, setSubTab] = useState<IntegrationTab>('shizuku');
  const [selectedFileId, setSelectedFileId] = useState(KOTLIN_TEMPLATES[0].id);
  const [pairIpPort, setPairIpPort] = useState('192.168.1.10:37099');
  const [pairCode, setPairCode] = useState('482913');
  const [connectPort, setConnectPort] = useState('41235');

  const activeTemplate = KOTLIN_TEMPLATES.find((f) => f.id === selectedFileId) ?? KOTLIN_TEMPLATES[0];

  const ipOnly = pairIpPort.includes(':') ? pairIpPort.split(':')[0] : pairIpPort;
  const pairCommand = `adb pair ${pairIpPort.trim()} ${pairCode.trim()}`;
  const connectCommand = `adb connect ${ipOnly.trim()}:${connectPort.trim()}`;

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} copiado al portapapeles.`);
    } catch {
      onNotify(`No se pudo copiar automáticamente ${label}.`);
    }
  };

  const handleOpenShizuku = () => {
    const mode = openShizukuNative();
    onNotify(
      mode === 'native'
        ? 'Abriendo Shizuku…'
        : 'Intent enviado a moe.shizuku.privileged.api. En Android abrirá Shizuku si está instalado.'
    );
  };

  const handleRequestShizukuPerm = () => {
    if (window.AlianUltraBridge?.requestShizukuPermission) {
      window.AlianUltraBridge.requestShizukuPermission();
      onNotify('Solicitando permiso a Shizuku…');
    } else {
      onNotify('Esta solicitud requiere ejecutar la app compilada en Android Studio (APK).');
    }
  };

  const handleOpenDevSettings = () => {
    const ok = openDeveloperSettingsNative();
    if (ok) {
      onNotify('Abriendo Opciones de desarrollador…');
    } else {
      onNotify('Abre manualmente Ajustes → Sistema → Opciones de desarrollador en Android.');
    }
  };

  const renderCheckRow = (label: string, value: boolean | null, hint: string) => {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
        <div>
          <div className="font-medium text-white">{label}</div>
          <div className="text-xs text-zinc-500">{hint}</div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium">
          {!bridgeStatus.isNativeApp || value === null ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-zinc-500" />
              <span className="text-zinc-400">Requiere APK nativa</span>
            </>
          ) : value ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Sí</span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-amber-400">No</span>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="au-enter space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Shizuku, Depuración Inalámbrica y Kotlin
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Sin conexiones falsas ni estados simulados: solo comprobaciones reales vía puente Android nativo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onRefreshBridge();
            onNotify(
              bridgeStatus.isNativeApp
                ? 'Estado nativo actualizado.'
                : 'Sin puente Kotlin detectado (entorno navegador web).'
            );
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Comprobar estado
        </button>
      </div>

      {/* Sub-navigation segmented bar */}
      <div className="inline-flex w-full overflow-x-auto rounded-xl bg-[#0D0D11] p-1 border border-white/10 sm:w-auto">
        <button
          type="button"
          onClick={() => setSubTab('shizuku')}
          className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap sm:flex-none ${
            subTab === 'shizuku' ? 'bg-[#E11D2E] text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          Shizuku
        </button>
        <button
          type="button"
          onClick={() => setSubTab('adb')}
          className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap sm:flex-none ${
            subTab === 'adb' ? 'bg-[#E11D2E] text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Wifi className="h-3.5 w-3.5" />
          Depuración inalámbrica
        </button>
        <button
          type="button"
          onClick={() => setSubTab('kotlin')}
          className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap sm:flex-none ${
            subTab === 'kotlin' ? 'bg-[#E11D2E] text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          Arquitectura Kotlin
        </button>
      </div>

      {/* Complete Native Android Studio Project Download */}
      <div className="au-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 max-w-2xl">
          <div className="text-sm font-semibold text-white">
            Proyecto Android Nativo completo (Kotlin + Jetpack Compose)
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            Incluye 34 archivos listos para compilar: <span className="font-mono text-zinc-300">AndroidManifest.xml</span>,
            Gradle, icono adaptativo, <span className="font-mono text-zinc-300">ShizukuManager</span>,{' '}
            <span className="font-mono text-zinc-300">WirelessAdbManager</span>,{' '}
            <span className="font-mono text-zinc-300">AppSelectorManager</span>,{' '}
            <span className="font-mono text-zinc-300">FloatingOverlayService</span>, DataStore, pruebas JUnit y
            workflow de GitHub Actions (<span className="font-mono text-zinc-300">build-apk.yml</span>). Este entorno no
            tiene JDK ni Android SDK para emitir el binario <span className="font-mono text-zinc-300">.apk</span>; descárgalo
            y compílalo en Android Studio o GitHub Actions.
          </p>
        </div>
        <a
          href="/downloads/ALIAN-ULTRA-Android-Kotlin.zip"
          download="ALIAN-ULTRA-Android-Kotlin.zip"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E11D2E] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#F4283A] whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          Descargar proyecto (.zip)
        </a>
      </div>

      {/* Honest execution banner */}
      {!bridgeStatus.isNativeApp && (
        <div className="au-card flex items-start gap-3 rounded-2xl p-4 text-xs leading-relaxed text-zinc-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D2E]" />
          <span>
            Estás ejecutando la vista interactiva en navegador web. Por seguridad de Android, un navegador no puede leer
            si Shizuku está instalado, comprobar permisos ADB ni abrir ventanas sobre otras apps. Usa el ZIP de arriba o
            la pestaña{' '}
            <button
              type="button"
              onClick={() => setSubTab('kotlin')}
              className="font-semibold text-[#F4283A] underline-offset-2 hover:underline"
            >
              Arquitectura Kotlin
            </button>{' '}
            para compilar tu APK real en Android Studio.
          </span>
        </div>
      )}

      {/* SHIZUKU TAB */}
      {subTab === 'shizuku' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="au-card rounded-2xl p-5 sm:p-6 lg:col-span-7 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Estado real de Shizuku</h2>
            <div className="divide-y divide-white/8">
              {renderCheckRow(
                'Shizuku instalado',
                bridgeStatus.shizukuInstalled,
                'Consulta PackageManager para moe.shizuku.privileged.api'
              )}
              {renderCheckRow(
                'Servicio binder iniciado',
                bridgeStatus.shizukuRunning,
                'Verifica Shizuku.pingBinder() sin datos simulados'
              )}
              {renderCheckRow(
                'Permiso concedido a ALIAN ULTRA',
                bridgeStatus.shizukuPermissionGranted,
                'Comprueba Shizuku.checkSelfPermission()'
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleOpenShizuku}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E11D2E] px-4 text-xs font-semibold text-white hover:bg-[#F4283A]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Abrir Shizuku
              </button>
              <button
                type="button"
                onClick={handleRequestShizukuPerm}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
              >
                Solicitar permiso
              </button>
            </div>
          </div>

          <div className="au-card rounded-2xl p-5 sm:p-6 lg:col-span-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">Instrucciones de configuración</h2>
            <ol className="space-y-3 text-xs leading-relaxed text-zinc-400">
              <li className="flex gap-2.5">
                <span className="font-mono font-semibold text-[#E11D2E]">01</span>
                <span>Instala Shizuku desde Google Play o su repositorio oficial en GitHub (RikkaApps/Shizuku).</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono font-semibold text-[#E11D2E]">02</span>
                <span>Activa Opciones de desarrollador y Depuración inalámbrica en tu teléfono Android 11+.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono font-semibold text-[#E11D2E]">03</span>
                <span>Inicia el servicio de Shizuku vinculando tu dispositivo con el código de 6 dígitos.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono font-semibold text-[#E11D2E]">04</span>
                <span>Abre ALIAN ULTRA (APK compilada en Kotlin) y autoriza el acceso cuando Shizuku lo solicite.</span>
              </li>
            </ol>
          </div>
        </div>
      )}

      {/* WIRELESS ADB TAB */}
      {subTab === 'adb' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="au-card rounded-2xl p-5 sm:p-6 lg:col-span-5 space-y-4">
              <h2 className="font-display text-base font-semibold text-white">Estado ADB y Depuración</h2>
              <div className="divide-y divide-white/8">
                {renderCheckRow(
                  'Depuración inalámbrica',
                  bridgeStatus.wirelessAdbEnabled,
                  'Lectura segura de solo consulta (adb_wifi_enabled)'
                )}
                {renderCheckRow(
                  'Autorización ADB',
                  bridgeStatus.adbAuthorized,
                  'Estado de Settings.Global.ADB_ENABLED'
                )}
              </div>
              <button
                type="button"
                onClick={handleOpenDevSettings}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 text-xs font-medium text-white hover:bg-white/[0.08]"
              >
                <Terminal className="h-3.5 w-3.5" />
                Abrir Opciones de desarrollador
              </button>
              <p className="text-[11px] leading-relaxed text-zinc-500">
                ALIAN ULTRA nunca intenta activar permisos protegidos sin tu autorización directa en los ajustes del
                sistema Android.
              </p>
            </div>

            <div className="au-card rounded-2xl p-5 sm:p-6 lg:col-span-7 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">Generador real de comandos ADB</h2>
                <p className="text-xs text-zinc-400">
                  Introduce los datos que muestra tu pantalla “Depuración inalámbrica” para copiar los comandos exactos.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="text-xs text-zinc-400">
                  IP y puerto de vinculación
                  <input
                    type="text"
                    value={pairIpPort}
                    onChange={(e) => setPairIpPort(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-black px-3 py-2 font-mono text-xs text-white focus:border-[#E11D2E] focus:outline-none"
                  />
                </label>
                <label className="text-xs text-zinc-400">
                  Código de 6 dígitos
                  <input
                    type="text"
                    value={pairCode}
                    onChange={(e) => setPairCode(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-black px-3 py-2 font-mono text-xs text-white focus:border-[#E11D2E] focus:outline-none"
                  />
                </label>
                <label className="text-xs text-zinc-400">
                  Puerto de conexión
                  <input
                    type="text"
                    value={connectPort}
                    onChange={(e) => setConnectPort(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-black px-3 py-2 font-mono text-xs text-white focus:border-[#E11D2E] focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/70 px-3.5 py-2.5">
                  <code className="overflow-x-auto font-mono text-xs text-zinc-100 whitespace-nowrap">
                    {pairCommand}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(pairCommand, 'Comando adb pair')}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-zinc-300 hover:bg-white/[0.08]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copiar
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/70 px-3.5 py-2.5">
                  <code className="overflow-x-auto font-mono text-xs text-zinc-100 whitespace-nowrap">
                    {connectCommand}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(connectCommand, 'Comando adb connect')}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-white/10 px-2.5 text-xs text-zinc-300 hover:bg-white/[0.08]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copiar
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Common errors */}
          <div className="au-card rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Detección y solución de errores frecuentes</h2>
            <div className="divide-y divide-white/8">
              {ADB_ERRORS.map((err) => (
                <div key={err.code} className="py-3 first:pt-0 last:pb-0">
                  <div className="font-mono text-xs font-semibold text-[#F4283A]">{err.code}</div>
                  <div className="mt-1 text-xs text-zinc-300">{err.cause}</div>
                  <div className="mt-0.5 text-xs text-zinc-500">Solución: {err.solution}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* KOTLIN ARCHITECTURE TAB */}
      {subTab === 'kotlin' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          <div className="au-card rounded-2xl p-3 lg:col-span-4 space-y-1">
            {KOTLIN_TEMPLATES.map((file) => {
              const active = file.id === activeTemplate.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={`flex w-full flex-col items-start rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active ? 'bg-[#E11D2E]/15 text-white' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold">{file.filename}</span>
                  <span className="mt-0.5 text-[11px] text-zinc-500">{file.title}</span>
                </button>
              );
            })}
          </div>

          <div className="au-card overflow-hidden rounded-2xl lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#101014] px-4 py-3">
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-white truncate">{activeTemplate.path}</div>
                <div className="text-[11px] text-zinc-400 truncate">{activeTemplate.summary}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyText(activeTemplate.code, activeTemplate.filename)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 hover:bg-white/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(activeTemplate.filename, activeTemplate.code);
                    onNotify(`Descargando ${activeTemplate.filename}`);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E11D2E] px-3 text-xs font-semibold text-white hover:bg-[#F4283A]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descargar
                </button>
              </div>
            </div>
            <pre className="max-h-[480px] overflow-auto bg-[#050507] p-4 font-mono text-[12px] leading-relaxed text-zinc-200">
              <code>{activeTemplate.code}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
