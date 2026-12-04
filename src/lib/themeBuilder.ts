export type WallpaperKind = 'none' | 'mesh';

export type MeshColors = [string, string, string, string];

export interface ThemeBuilderConfig {
  mode: 'dark' | 'light';
  background: string;
  sidebar: string;
  surface: string;
  accent: string;
  foreground: string;
  wallpaperKind: WallpaperKind;
  wallpaperOpacity: number;
  surfaceOpacity: number;
  backdropBlur: number;
  meshColors: MeshColors;
  meshSeed: number;
  meshGrain: number;
}

export interface ThemeBuilderPreset {
  id: string;
  name: string;
  description: string;
  config: ThemeBuilderConfig;
}

export const THEME_BUILDER_STORAGE_KEY = 'gitora-custom-theme';
export const THEME_BUILDER_STYLE_ID = 'gitora-theme-builder-style';

export const DEFAULT_MESH_COLORS: MeshColors = [
  '#101820',
  '#354b60',
  '#7394ac',
  '#b8d0de',
];

export const DEFAULT_THEME_BUILDER_CONFIG: ThemeBuilderConfig = {
  mode: 'dark',
  background: '#14151a',
  sidebar: '#1a1c23',
  surface: '#22252f',
  accent: '#7c8cff',
  foreground: '#e5e7ef',
  wallpaperKind: 'none',
  wallpaperOpacity: 55,
  surfaceOpacity: 82,
  backdropBlur: 14,
  meshColors: DEFAULT_MESH_COLORS,
  meshSeed: 42,
  meshGrain: 18,
};

export const THEME_BUILDER_PRESETS: readonly ThemeBuilderPreset[] = [
  {
    id: 'volt-obsidian',
    name: 'Volt Obsidian',
    description: 'Угольный чёрный с кислотно-лаймовым акцентом',
    config: {
      mode: 'dark',
      background: '#0a0a0a',
      sidebar: '#131517',
      surface: '#1c1e22',
      accent: '#c7ff2e',
      foreground: '#f7f7f1',
      wallpaperKind: 'none',
      wallpaperOpacity: 45,
      surfaceOpacity: 86,
      backdropBlur: 14,
      meshColors: ['#0a0a0a', '#1c1e22', '#6f7780', '#c7ff2e'],
      meshSeed: 17,
      meshGrain: 16,
    },
  },
  {
    id: 'flame',
    name: 'Пламя',
    description: 'Тёплый графит с неоново-оранжевым свечением',
    config: {
      mode: 'dark',
      background: '#120e0c',
      sidebar: '#1c1714',
      surface: '#2b2420',
      accent: '#ff6e19',
      foreground: '#f6ede6',
      wallpaperKind: 'mesh',
      wallpaperOpacity: 82,
      surfaceOpacity: 62,
      backdropBlur: 18,
      meshColors: ['#120e0c', '#6e2500', '#ff6e19', '#ffbe99'],
      meshSeed: 29,
      meshGrain: 24,
    },
  },
  {
    id: 'sage-forest',
    name: 'Шалфей',
    description: 'Глубокий хвойно-шалфейный с природной мягкостью',
    config: {
      mode: 'dark',
      background: '#141a12',
      sidebar: '#1e271b',
      surface: '#2c3826',
      accent: '#a8ba96',
      foreground: '#edf2e7',
      wallpaperKind: 'mesh',
      wallpaperOpacity: 85,
      surfaceOpacity: 60,
      backdropBlur: 18,
      meshColors: ['#141a12', '#2f4028', '#687c58', '#c2ccb6'],
      meshSeed: 64,
      meshGrain: 22,
    },
  },
  {
    id: 'arctic-mesh',
    name: 'Arctic Mesh',
    description: 'Стальной синий меш-градиент с матовым стеклом',
    config: {
      mode: 'dark',
      background: '#0d1620',
      sidebar: '#162433',
      surface: '#22364a',
      accent: '#88b4d4',
      foreground: '#f0f6fa',
      wallpaperKind: 'mesh',
      wallpaperOpacity: 92,
      surfaceOpacity: 56,
      backdropBlur: 20,
      meshColors: ['#0d1620', '#2f4d68', '#7394ac', '#cde3f0'],
      meshSeed: 12,
      meshGrain: 24,
    },
  },
  {
    id: 'studio-lime',
    name: 'Studio Lime',
    description: 'Светлый минимализм с ярким лаймовым акцентом',
    config: {
      mode: 'light',
      background: '#e7e8e3',
      sidebar: '#dcdfd8',
      surface: '#fafbf8',
      accent: '#d4f028',
      foreground: '#1b1d20',
      wallpaperKind: 'none',
      wallpaperOpacity: 55,
      surfaceOpacity: 88,
      backdropBlur: 12,
      meshColors: ['#e7e8e3', '#d4f028', '#c9d0d6', '#ffffff'],
      meshSeed: 51,
      meshGrain: 14,
    },
  },
  {
    id: 'warm-aura',
    name: 'Warm Aura',
    description: 'Светлое стекло поверх янтарно-синего меш-градиента',
    config: {
      mode: 'light',
      background: '#f4f2ee',
      sidebar: '#ebe8e2',
      surface: '#ffffff',
      accent: '#141416',
      foreground: '#18181b',
      wallpaperKind: 'mesh',
      wallpaperOpacity: 90,
      surfaceOpacity: 62,
      backdropBlur: 22,
      meshColors: ['#f4f2ee', '#f0a43b', '#54779c', '#d96b27'],
      meshSeed: 83,
      meshGrain: 20,
    },
  },
];

export function sanitizeHexColor(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (/^#[0-9a-f]{6}$/iu.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-f]{3}$/iu.test(trimmed)) {
    const [, r, g, b] = trimmed.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = sanitizeHexColor(hex, '#000000').slice(1);
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function pickContrastText(bgHex: string): string {
  return relativeLuminance(bgHex) > 0.36 ? '#111318' : '#f8fafc';
}

export function inferThemeMode(bgHex: string): 'dark' | 'light' {
  return relativeLuminance(bgHex) > 0.36 ? 'light' : 'dark';
}

function normalizeMeshColors(input: unknown): MeshColors {
  if (!Array.isArray(input) || input.length < 4) {
    return [...DEFAULT_MESH_COLORS] as MeshColors;
  }
  return [
    sanitizeHexColor(String(input[0] ?? ''), DEFAULT_MESH_COLORS[0]),
    sanitizeHexColor(String(input[1] ?? ''), DEFAULT_MESH_COLORS[1]),
    sanitizeHexColor(String(input[2] ?? ''), DEFAULT_MESH_COLORS[2]),
    sanitizeHexColor(String(input[3] ?? ''), DEFAULT_MESH_COLORS[3]),
  ];
}

export function normalizeThemeBuilderConfig(
  input: Partial<ThemeBuilderConfig>,
): ThemeBuilderConfig {
  const mode = input.mode === 'light' ? 'light' : 'dark';
  const background = sanitizeHexColor(
    input.background ?? '',
    DEFAULT_THEME_BUILDER_CONFIG.background,
  );
  const sidebar = sanitizeHexColor(
    input.sidebar ?? '',
    DEFAULT_THEME_BUILDER_CONFIG.sidebar,
  );
  const surface = sanitizeHexColor(
    input.surface ?? '',
    DEFAULT_THEME_BUILDER_CONFIG.surface,
  );
  const accent = sanitizeHexColor(
    input.accent ?? '',
    DEFAULT_THEME_BUILDER_CONFIG.accent,
  );
  const foreground = sanitizeHexColor(
    input.foreground ?? '',
    DEFAULT_THEME_BUILDER_CONFIG.foreground,
  );
  const wallpaperKind: WallpaperKind = input.wallpaperKind === 'mesh' ? 'mesh' : 'none';

  return {
    mode,
    background,
    sidebar,
    surface,
    accent,
    foreground,
    wallpaperKind,
    wallpaperOpacity: clamp(
      input.wallpaperOpacity ?? DEFAULT_THEME_BUILDER_CONFIG.wallpaperOpacity,
      10,
      100,
    ),
    surfaceOpacity: clamp(
      input.surfaceOpacity ?? DEFAULT_THEME_BUILDER_CONFIG.surfaceOpacity,
      25,
      100,
    ),
    backdropBlur: clamp(
      input.backdropBlur ?? DEFAULT_THEME_BUILDER_CONFIG.backdropBlur,
      0,
      32,
    ),
    meshColors: normalizeMeshColors(input.meshColors),
    meshSeed: Math.floor(
      clamp(input.meshSeed ?? DEFAULT_THEME_BUILDER_CONFIG.meshSeed, 1, 9999),
    ),
    meshGrain: clamp(
      input.meshGrain ?? DEFAULT_THEME_BUILDER_CONFIG.meshGrain,
      0,
      60,
    ),
  };
}

function seededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

export function buildMeshGradientBackground(
  meshColors: MeshColors,
  meshSeed: number,
): string {
  const rand = seededRandom(meshSeed);
  const spots: string[] = [];
  // 6 organic overlapping radial stops built from the 4 mesh colors.
  const order = [0, 1, 2, 3, 1, 2];
  for (let i = 0; i < order.length; i += 1) {
    const color = meshColors[order[i]];
    const x = Math.round(10 + rand() * 80);
    const y = Math.round(10 + rand() * 80);
    const rx = Math.round(45 + rand() * 38);
    const ry = Math.round(45 + rand() * 38);
    spots.push(
      `radial-gradient(${rx}% ${ry}% at ${x}% ${y}%, ${color} 0%, transparent 72%)`,
    );
  }
  return spots.join(', ');
}

export function generateThemeCss(rawConfig: ThemeBuilderConfig): string {
  const config = normalizeThemeBuilderConfig(rawConfig);
  const hasMesh = config.wallpaperKind === 'mesh';
  const surfaceAlpha = hasMesh ? config.surfaceOpacity : 100;

  const { r: inkR, g: inkG, b: inkB } = hexToRgb(config.foreground);
  const selectionInk = pickContrastText(config.accent);
  const sidebarInk = pickContrastText(config.sidebar);

  const paperLight = `color-mix(in oklab, ${config.surface} 70%, ${config.background})`;
  const paper = `color-mix(in oklab, ${config.surface} 85%, ${config.foreground} 6%)`;
  const surfaceExpr = hasMesh
    ? `color-mix(in oklab, ${config.surface} ${surfaceAlpha}%, transparent)`
    : config.surface;
  const surfaceSoftExpr = hasMesh
    ? `color-mix(in oklab, ${config.surface} ${Math.max(25, surfaceAlpha - 10)}%, transparent)`
    : `color-mix(in oklab, ${config.surface} 82%, ${config.background})`;
  const surfaceStrongExpr = hasMesh
    ? `color-mix(in oklab, ${config.surface} ${Math.min(100, surfaceAlpha + 10)}%, ${config.foreground} 8%)`
    : `color-mix(in oklab, ${config.surface} 88%, ${config.foreground} 10%)`;
  const headerBgExpr = hasMesh
    ? `color-mix(in oklab, ${config.surface} ${Math.min(94, surfaceAlpha + 8)}%, transparent)`
    : `color-mix(in oklab, ${config.background} 92%, transparent)`;
  const sidebarBgExpr = hasMesh
    ? `color-mix(in oklab, ${config.sidebar} ${surfaceAlpha}%, transparent)`
    : config.sidebar;

  const meshRules = hasMesh
    ? `
html,
body {
  background-color: ${config.background} !important;
}

#root {
  position: relative;
  z-index: 1;
  background-color: transparent !important;
}

[data-app-shell] {
  background-color: transparent !important;
}

[data-gitora-sidebar],
[data-detail-panel],
[data-app-header],
.modal-panel {
  backdrop-filter: blur(${config.backdropBlur}px);
  -webkit-backdrop-filter: blur(${config.backdropBlur}px);
}

@media (prefers-reduced-transparency: reduce) {
  :root,
  :root[data-theme='dark'],
  :root[data-theme='light'] {
    --app-bg: ${config.background};
    --surface: ${config.surface};
    --surface-soft: color-mix(in oklab, ${config.surface} 82%, ${config.background});
    --surface-strong: color-mix(in oklab, ${config.surface} 88%, ${config.foreground} 10%);
    --header-bg: color-mix(in oklab, ${config.background} 92%, transparent);
    --graph-bg: color-mix(in oklab, ${config.background} 92%, ${config.surface});
  }

  [data-gitora-sidebar] {
    background-color: ${config.sidebar} !important;
  }

  [data-gitora-sidebar],
  [data-detail-panel],
  [data-app-header],
  .modal-panel {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
}
`
    : '';

  return `:root,
:root[data-theme='dark'],
:root[data-theme='light'] {
  color-scheme: ${config.mode};
  --app-bg: ${hasMesh ? 'transparent' : config.background};
  --paper-light: ${paperLight};
  --paper: ${paper};
  --white: ${config.surface};
  --surface: ${surfaceExpr};
  --surface-soft: ${surfaceSoftExpr};
  --surface-strong: ${surfaceStrongExpr};
  --header-bg: ${headerBgExpr};
  --graph-bg: ${hasMesh ? 'transparent' : `color-mix(in oklab, ${config.background} 92%, ${config.surface})`};
  --ink: ${config.foreground};
  --ink-rgb: ${inkR} ${inkG} ${inkB};
  --muted: color-mix(in oklab, ${config.foreground} 68%, ${config.background});
  --line: color-mix(in oklab, ${config.foreground} 14%, transparent);
  --branch-main: ${config.accent};
  --sage: ${config.accent};
  --selection-bg: ${config.accent};
  --selection-ink: ${selectionInk};
  --on-dark-surface: ${selectionInk};
  --on-ink: ${selectionInk};
  --overlay: ${config.mode === 'dark' ? 'rgba(7, 5, 10, .72)' : 'rgba(18, 20, 26, .48)'};
  --shadow-border: 0 0 0 1px color-mix(in oklab, ${config.foreground} 12%, transparent);
}

[data-gitora-sidebar] {
  background-color: ${sidebarBgExpr} !important;
  color: ${sidebarInk} !important;
  border-right: 1px solid color-mix(in oklab, ${sidebarInk} 10%, transparent);
}

[data-gitora-sidebar] [class*="text-[#E7E0D6]"] {
  color: ${sidebarInk} !important;
}

[data-gitora-sidebar] [class*="text-[rgba(231,224,214"] {
  color: color-mix(in oklab, ${sidebarInk} 68%, transparent) !important;
}

[class*="bg-[#261732]"]:not(button):not(a):not([data-gitora-sidebar]):not([data-login-brand-badge]),
[class*="bg-[#1D1226]"] {
  background-color: ${hasMesh ? `color-mix(in oklab, ${config.surface} ${Math.min(96, surfaceAlpha + 12)}%, ${config.foreground} 6%)` : `color-mix(in oklab, ${config.surface} 92%, ${config.foreground} 8%)`} !important;
  color: var(--ink) !important;
  border-color: var(--line) !important;${hasMesh ? `\n  backdrop-filter: blur(${config.backdropBlur}px);\n  -webkit-backdrop-filter: blur(${config.backdropBlur}px);` : ''}
}

[class*="bg-[#261732]"]:not(button):not(a):not([data-gitora-sidebar]):not([data-login-brand-badge]) [class*="text-[#E7E0D6]"],
[class*="bg-[#1D1226]"] [class*="text-[#E7E0D6]"] {
  color: var(--ink) !important;
}

[class*="bg-[#261732]"]:not(button):not(a):not([data-gitora-sidebar]):not([data-login-brand-badge]) [class*="text-[rgba(231,224,214"],
[class*="bg-[#1D1226]"] [class*="text-[rgba(231,224,214"] {
  color: color-mix(in oklab, var(--ink) 78%, transparent) !important;
}

[data-login-brand-badge],
button[class*="bg-[#261732]"],
a[class*="bg-[#261732]"],
[class*="bg-[#AEA989]"] {
  background-color: var(--branch-main) !important;
  color: var(--selection-ink) !important;
}

[data-login-brand-badge] [class*="text-[#E7E0D6]"] {
  color: var(--selection-ink) !important;
}

[class*="bg-[var(--selection-bg)]"] [class*="text-[#7D7482]"],
[class*="bg-[var(--selection-bg)]"] [class*="text-[var(--muted)]"] {
  color: color-mix(in oklab, var(--selection-ink) 74%, transparent) !important;
}

[class*="bg-[var(--selection-bg)]"] button[class*="bg-[#261732]"] {
  background-color: var(--selection-ink) !important;
  color: var(--selection-bg) !important;
}
${meshRules}`;
}

export function readSavedThemeBuilderConfig(
  storageValue: string | null | undefined,
): ThemeBuilderConfig | null {
  if (!storageValue) return null;
  try {
    const parsed = JSON.parse(storageValue) as Partial<ThemeBuilderConfig>;
    if (!parsed || typeof parsed !== 'object') return null;
    return normalizeThemeBuilderConfig(parsed);
  } catch {
    return null;
  }
}

let previewConfig: ThemeBuilderConfig | null = null;
let isPreviewActive = false;
let cachedRawStorage: string | null | undefined;
let cachedSavedConfig: ThemeBuilderConfig | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeThemeBuilderChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSavedThemeBuilderConfig(): ThemeBuilderConfig | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(THEME_BUILDER_STORAGE_KEY);
  if (raw !== cachedRawStorage) {
    cachedRawStorage = raw;
    cachedSavedConfig = readSavedThemeBuilderConfig(raw);
  }
  return cachedSavedConfig;
}

export function getActiveThemeBuilderConfig(): ThemeBuilderConfig | null {
  return isPreviewActive ? previewConfig : getSavedThemeBuilderConfig();
}

export function applyThemeBuilderToDocument(
  config: ThemeBuilderConfig | null,
  root: HTMLElement | undefined = typeof document !== 'undefined' ? document.documentElement : undefined,
): void {
  if (typeof document === 'undefined' || !root) return;
  let styleEl = document.getElementById(THEME_BUILDER_STYLE_ID) as HTMLStyleElement | null;

  if (!config) {
    if (styleEl) styleEl.remove();
    delete root.dataset.themeCustom;
    return;
  }

  const normalized = normalizeThemeBuilderConfig(config);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = THEME_BUILDER_STYLE_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = generateThemeCss(normalized);
  root.dataset.theme = normalized.mode;
  root.dataset.themeCustom = 'true';
}

export function previewThemeBuilderConfig(config: ThemeBuilderConfig | null): void {
  previewConfig = config ? normalizeThemeBuilderConfig(config) : null;
  isPreviewActive = true;
  applyThemeBuilderToDocument(previewConfig);
  notifyListeners();
}

export function clearThemeBuilderPreview(): void {
  if (!isPreviewActive) return;
  isPreviewActive = false;
  previewConfig = null;
  applyThemeBuilderToDocument(getSavedThemeBuilderConfig());
  notifyListeners();
}

export function saveThemeBuilderConfig(config: ThemeBuilderConfig | null): void {
  isPreviewActive = false;
  previewConfig = null;
  if (typeof localStorage !== 'undefined') {
    if (config) {
      const normalized = normalizeThemeBuilderConfig(config);
      const raw = JSON.stringify(normalized);
      localStorage.setItem(THEME_BUILDER_STORAGE_KEY, raw);
      cachedRawStorage = raw;
      cachedSavedConfig = normalized;
    } else {
      localStorage.removeItem(THEME_BUILDER_STORAGE_KEY);
      cachedRawStorage = null;
      cachedSavedConfig = null;
    }
  }
  applyThemeBuilderToDocument(config);
  notifyListeners();
}
