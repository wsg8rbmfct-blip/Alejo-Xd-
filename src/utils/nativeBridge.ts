import { DeviceInfo, GamePackageEntry, NativeBridgeStatus, SensitivityProfile } from '../types/alian';
import { getStorageByteSize } from './storage';

export function getNativeBridgeStatus(): NativeBridgeStatus {
  const bridge = window.AlianUltraBridge;
  if (!bridge?.getStatusJson) {
    return {
      isNativeApp: false,
      shizukuInstalled: null,
      shizukuRunning: null,
      shizukuPermissionGranted: null,
      wirelessAdbEnabled: null,
      adbAuthorized: null,
      overlayPermissionGranted: null,
      installedPackages: [],
      deviceManufacturer: null,
      deviceModel: null,
      androidVersion: null,
      sdkInt: null,
    };
  }

  try {
    const parsed = JSON.parse(bridge.getStatusJson()) as Partial<NativeBridgeStatus>;
    let installedPackages: GamePackageEntry[] = [];
    if (bridge.getInstalledPackagesJson) {
      try {
        const pkgList = JSON.parse(bridge.getInstalledPackagesJson()) as Array<{
          packageName: string;
          label: string;
          publisher: string;
          installedOnDevice: boolean;
        }>;
        installedPackages = pkgList.map((item) => ({
          packageName: item.packageName,
          label: item.label,
          publisher: item.publisher,
          installedOnDevice: item.installedOnDevice,
          source: 'native',
        }));
      } catch {
        installedPackages = [];
      }
    }

    return {
      isNativeApp: true,
      shizukuInstalled: parsed.shizukuInstalled ?? null,
      shizukuRunning: parsed.shizukuRunning ?? null,
      shizukuPermissionGranted: parsed.shizukuPermissionGranted ?? null,
      wirelessAdbEnabled: parsed.wirelessAdbEnabled ?? null,
      adbAuthorized: parsed.adbAuthorized ?? null,
      overlayPermissionGranted: parsed.overlayPermissionGranted ?? null,
      installedPackages,
      deviceManufacturer: parsed.deviceManufacturer ?? null,
      deviceModel: parsed.deviceModel ?? null,
      androidVersion: parsed.androidVersion ?? null,
      sdkInt: parsed.sdkInt ?? null,
    };
  } catch {
    return {
      isNativeApp: true,
      shizukuInstalled: null,
      shizukuRunning: null,
      shizukuPermissionGranted: null,
      wirelessAdbEnabled: null,
      adbAuthorized: null,
      overlayPermissionGranted: null,
      installedPackages: [],
      deviceManufacturer: null,
      deviceModel: null,
      androidVersion: null,
      sdkInt: null,
    };
  }
}

export function launchAndroidPackage(packageName: string): 'native' | 'intent' {
  if (window.AlianUltraBridge?.launchPackage) {
    const ok = window.AlianUltraBridge.launchPackage(packageName);
    if (ok) return 'native';
  }
  const intentUrl = `intent://#Intent;package=${encodeURIComponent(packageName)};action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;end`;
  window.location.href = intentUrl;
  return 'intent';
}

export function requestOverlayPermissionNative(): boolean {
  return window.AlianUltraBridge?.requestOverlayPermission?.() ?? false;
}

export function startNativeOverlay(profile: SensitivityProfile): boolean {
  return window.AlianUltraBridge?.startFloatingOverlay?.(JSON.stringify(profile)) ?? false;
}

export function stopNativeOverlay(): boolean {
  return window.AlianUltraBridge?.stopFloatingOverlay?.() ?? false;
}

export function openShizukuNative(): 'native' | 'intent' {
  if (window.AlianUltraBridge?.openShizuku) {
    const ok = window.AlianUltraBridge.openShizuku();
    if (ok) return 'native';
  }
  window.location.href =
    'intent://#Intent;package=moe.shizuku.privileged.api;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;end';
  return 'intent';
}

export function openDeveloperSettingsNative(): boolean {
  return window.AlianUltraBridge?.openDeveloperSettings?.() ?? false;
}

export async function collectDeviceInfo(): Promise<DeviceInfo> {
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    getBattery?: () => Promise<{ level: number; charging: boolean }>;
  };

  let batteryLevel: number | null = null;
  let batteryCharging: boolean | null = null;
  if (typeof nav.getBattery === 'function') {
    try {
      const battery = await nav.getBattery();
      batteryLevel = Math.round(battery.level * 100);
      batteryCharging = Boolean(battery.charging);
    } catch {
      batteryLevel = null;
      batteryCharging = null;
    }
  }

  return {
    platform: isAndroid ? 'Android' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : /iPhone|iPad/i.test(ua) ? 'iOS' : 'Navegador',
    isAndroid,
    isMobile,
    userAgent: ua,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    pixelRatio: window.devicePixelRatio || 1,
    hardwareConcurrency: typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null,
    deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
    touchPoints: typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0,
    language: navigator.language || 'es',
    online: navigator.onLine,
    storageBytes: getStorageByteSize(),
    batteryLevel,
    batteryCharging,
  };
}

export function measureRefreshRateHz(durationMs = 900): Promise<number> {
  return new Promise((resolve) => {
    let frames = 0;
    const start = performance.now();

    const tick = (now: number) => {
      frames += 1;
      if (now - start >= durationMs) {
        const hz = Math.round((frames * 1000) / Math.max(1, now - start));
        resolve(hz);
      } else {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  });
}
