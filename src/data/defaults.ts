import { AppSettings, GamePackageEntry, PresetMode, SensitivityProfile } from '../types/alian';

export const APP_VERSION = '1.0.0';
export const SHIZUKU_PACKAGE = 'moe.shizuku.privileged.api';

export const BUILTIN_GAMES: GamePackageEntry[] = [
  {
    packageName: 'com.dts.freefireth',
    label: 'Free Fire',
    publisher: 'Garena International',
    source: 'builtin',
  },
  {
    packageName: 'com.dts.freefiremax',
    label: 'Free Fire MAX',
    publisher: 'Garena International',
    source: 'builtin',
  },
];

export const MODE_PRESETS: Record<
  PresetMode,
  { label: string; description: string; axisX: number; axisY: number }
> = {
  normal: {
    label: 'Normal',
    description: 'Respuesta lineal equilibrada para control diario.',
    axisX: 1.0,
    axisY: 1.0,
  },
  iphone: {
    label: 'Suave',
    description: 'Curva más estable en eje horizontal con elevación controlada.',
    axisX: 1.2,
    axisY: 1.35,
  },
  custom: {
    label: 'Personalizado',
    description: 'Ajuste manual independiente para cada eje y zona táctil.',
    axisX: 1.45,
    axisY: 1.65,
  },
};

export const DEFAULT_PROFILES: SensitivityProfile[] = [
  {
    id: 'profile-1',
    name: 'Perfil 1',
    description: 'Configuración base equilibrada para sesiones estándar.',
    mode: 'normal',
    globalEnabled: true,
    axisX: 1.0,
    axisY: 1.0,
    zone: 'all',
    dpiReference: 411,
    targetPackage: 'com.dts.freefireth',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'profile-2',
    name: 'Perfil 2',
    description: 'Respuesta ágil con mayor desplazamiento vertical en eje Y.',
    mode: 'iphone',
    globalEnabled: true,
    axisX: 1.3,
    axisY: 1.55,
    zone: 'right',
    dpiReference: 480,
    targetPackage: 'com.dts.freefiremax',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'profile-custom',
    name: 'Perfil personalizado',
    description: 'Espacio editable para guardar tu calibración personal.',
    mode: 'custom',
    globalEnabled: true,
    axisX: 1.15,
    axisY: 1.25,
    zone: 'all',
    dpiReference: 440,
    targetPackage: 'com.dts.freefireth',
    updatedAt: new Date().toISOString(),
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'oled',
  selectedPackage: 'com.dts.freefireth',
  customPackages: [],
  showNativeDisclaimer: true,
  overlay: {
    enabled: false,
    expanded: true,
    compactOpacity: 0.96,
    snapToEdge: true,
    reticle: {
      enabled: false,
      style: 'cross',
      color: '#e11d2e',
      size: 18,
      thickness: 2,
      opacity: 0.9,
      gap: 4,
    },
  },
};

export const ADB_ERRORS = [
  {
    code: 'device offline / cannot connect',
    cause: 'El puerto temporal de depuración inalámbrica cambió al reiniciar Wi-Fi o bloquear pantalla.',
    solution: 'Abre Opciones de desarrollador → Depuración inalámbrica y verifica el nuevo puerto activo antes de ejecutar adb connect.',
  },
  {
    code: 'error: protocol fault (couldn’t read status)',
    cause: 'Código de vinculación expirado o el diálogo de vinculación se cerró antes de completar adb pair.',
    solution: 'Mantén abierta la ventana “Vincular dispositivo con código de vinculación” y ejecuta el comando con el código nuevo.',
  },
  {
    code: 'unauthorized',
    cause: 'El dispositivo todavía no autorizó la clave RSA de tu computadora o de Shizuku.',
    solution: 'Acepta el aviso emergente “¿Permitir depuración por USB/Wi-Fi?” o revoca autorizaciones previas en Opciones de desarrollador.',
  },
  {
    code: 'failed to connect (connection refused)',
    cause: 'El teléfono y la computadora están en subredes distintas o el router tiene aislamiento AP activo.',
    solution: 'Conecta ambos equipos a la misma red Wi-Fi (sin modo invitado) y desactiva VPN temporalmente.',
  },
];
