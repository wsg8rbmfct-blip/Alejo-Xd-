export type NavTab =
  | 'dashboard'
  | 'sensitivity'
  | 'overlay'
  | 'profiles'
  | 'integration'
  | 'settings';

export type TouchZone = 'left' | 'all' | 'right';

export type PresetMode = 'normal' | 'iphone' | 'custom';

export type ThemeVariant = 'oled' | 'graphite' | 'crimson';

export interface SensitivityProfile {
  id: string;
  name: string;
  description: string;
  mode: PresetMode;
  globalEnabled: boolean;
  axisX: number;
  axisY: number;
  zone: TouchZone;
  dpiReference: number;
  targetPackage: string;
  updatedAt: string;
}

export interface ReticleConfig {
  enabled: boolean;
  style: 'cross' | 'dot' | 'circle' | 't-shape';
  color: '#e11d2e' | '#ffffff' | '#22c55e' | '#38bdf8' | '#f59e0b';
  size: number;
  thickness: number;
  opacity: number;
  gap: number;
}

export interface OverlayConfig {
  enabled: boolean;
  expanded: boolean;
  compactOpacity: number;
  snapToEdge: boolean;
  reticle: ReticleConfig;
}

export interface GamePackageEntry {
  packageName: string;
  label: string;
  publisher: string;
  source: 'builtin' | 'native' | 'custom';
  installedOnDevice?: boolean;
}

export interface AppSettings {
  theme: ThemeVariant;
  selectedPackage: string;
  customPackages: GamePackageEntry[];
  showNativeDisclaimer: boolean;
  overlay: OverlayConfig;
}

export interface NativeBridgeStatus {
  isNativeApp: boolean;
  shizukuInstalled: boolean | null;
  shizukuRunning: boolean | null;
  shizukuPermissionGranted: boolean | null;
  wirelessAdbEnabled: boolean | null;
  adbAuthorized: boolean | null;
  overlayPermissionGranted: boolean | null;
  installedPackages: GamePackageEntry[];
  deviceManufacturer: string | null;
  deviceModel: string | null;
  androidVersion: string | null;
  sdkInt: number | null;
}

export interface DeviceInfo {
  platform: string;
  isAndroid: boolean;
  isMobile: boolean;
  userAgent: string;
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  pixelRatio: number;
  hardwareConcurrency: number | null;
  deviceMemoryGb: number | null;
  touchPoints: number;
  language: string;
  online: boolean;
  storageBytes: number;
  batteryLevel: number | null;
  batteryCharging: boolean | null;
}

export interface KotlinTemplateFile {
  id: string;
  filename: string;
  path: string;
  language: 'kotlin' | 'xml' | 'gradle';
  title: string;
  summary: string;
  code: string;
}

declare global {
  interface Window {
    AlianUltraBridge?: {
      getStatusJson?: () => string;
      getInstalledPackagesJson?: () => string;
      requestShizukuPermission?: () => void;
      openShizuku?: () => boolean;
      openDeveloperSettings?: () => boolean;
      requestOverlayPermission?: () => boolean;
      startFloatingOverlay?: (profileJson: string) => boolean;
      stopFloatingOverlay?: () => boolean;
      launchPackage?: (packageName: string) => boolean;
    };
  }
}
