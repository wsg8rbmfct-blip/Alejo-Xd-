import { DEFAULT_PROFILES, DEFAULT_SETTINGS } from '../data/defaults';
import { AppSettings, SensitivityProfile } from '../types/alian';

const KEYS = {
  profiles: 'alian_ultra_profiles_v1',
  activeProfileId: 'alian_ultra_active_profile_v1',
  settings: 'alian_ultra_settings_v1',
};

export function loadProfiles(): SensitivityProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.profiles);
    if (!raw) return DEFAULT_PROFILES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PROFILES;
    return parsed as SensitivityProfile[];
  } catch {
    return DEFAULT_PROFILES;
  }
}

export function saveProfiles(profiles: SensitivityProfile[]): void {
  try {
    localStorage.setItem(KEYS.profiles, JSON.stringify(profiles));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadActiveProfileId(profiles: SensitivityProfile[]): string {
  try {
    const saved = localStorage.getItem(KEYS.activeProfileId);
    if (saved && profiles.some((p) => p.id === saved)) return saved;
  } catch {
    // Fallback below
  }
  return profiles[0]?.id ?? DEFAULT_PROFILES[0].id;
}

export function saveActiveProfileId(id: string): void {
  try {
    localStorage.setItem(KEYS.activeProfileId, id);
  } catch {
    // Ignore
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      overlay: {
        ...DEFAULT_SETTINGS.overlay,
        ...(parsed.overlay ?? {}),
        reticle: {
          ...DEFAULT_SETTINGS.overlay.reticle,
          ...(parsed.overlay?.reticle ?? {}),
        },
      },
      customPackages: Array.isArray(parsed.customPackages) ? parsed.customPackages : [],
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function clearAllStorage(): void {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}

export function getStorageByteSize(): number {
  try {
    let total = 0;
    Object.values(KEYS).forEach((k) => {
      const value = localStorage.getItem(k);
      if (value) total += new Blob([k + value]).size;
    });
    return total;
  } catch {
    return 0;
  }
}

export function encodeProfileShareCode(profile: SensitivityProfile): string {
  const payload = {
    v: 1,
    n: profile.name,
    m: profile.mode,
    g: profile.globalEnabled,
    x: Number(profile.axisX.toFixed(2)),
    y: Number(profile.axisY.toFixed(2)),
    z: profile.zone,
    d: profile.dpiReference,
    p: profile.targetPackage,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return `ALIAN-${btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

export function decodeProfileShareCode(code: string): SensitivityProfile | null {
  try {
    const cleaned = code.trim();
    if (!cleaned.startsWith('ALIAN-')) return null;
    const base64Url = cleaned.slice('ALIAN-'.length);
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json) as {
      v?: number;
      n?: string;
      m?: SensitivityProfile['mode'];
      g?: boolean;
      x?: number;
      y?: number;
      z?: SensitivityProfile['zone'];
      d?: number;
      p?: string;
    };
    const axisX = typeof data.x === 'number' ? clampAxis(data.x) : 1.0;
    const axisY = typeof data.y === 'number' ? clampAxis(data.y) : 1.0;
    return {
      id: `imported-${Date.now()}`,
      name: (data.n ?? 'Perfil importado').slice(0, 40),
      description: 'Importado mediante código de preset ALIAN.',
      mode: data.m === 'normal' || data.m === 'iphone' || data.m === 'custom' ? data.m : 'custom',
      globalEnabled: Boolean(data.g ?? true),
      axisX,
      axisY,
      zone: data.z === 'left' || data.z === 'right' || data.z === 'all' ? data.z : 'all',
      dpiReference: typeof data.d === 'number' ? Math.max(120, Math.min(1200, Math.round(data.d))) : 411,
      targetPackage: typeof data.p === 'string' && data.p.includes('.') ? data.p : 'com.dts.freefireth',
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clampAxis(value: number): number {
  if (Number.isNaN(value)) return 1.0;
  return Math.max(0.1, Math.min(4.0, Math.round(value * 100) / 100));
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
