import { describe, expect, it } from 'vitest';
import {
  THEME_BUILDER_PRESETS,
  THEME_BUILDER_STORAGE_KEY,
  buildMeshGradientBackground,
  generateThemeCss,
  getActiveThemeBuilderConfig,
  inferThemeMode,
  normalizeThemeBuilderConfig,
  pickContrastText,
  readSavedThemeBuilderConfig,
  saveThemeBuilderConfig,
} from './themeBuilder';

describe('themeBuilder', () => {
  it('provides 6 starter presets with valid configs', () => {
    expect(THEME_BUILDER_PRESETS).toHaveLength(6);
    const ids = THEME_BUILDER_PRESETS.map((p) => p.id);
    expect(ids).toEqual([
      'volt-obsidian',
      'flame',
      'sage-forest',
      'arctic-mesh',
      'studio-lime',
      'warm-aura',
    ]);
  });

  it('builds deterministic 6-stop mesh gradient from 4 colors and seed', () => {
    const colors: [string, string, string, string] = [
      '#0d1620',
      '#2f4d68',
      '#7394ac',
      '#cde3f0',
    ];
    const bgA = buildMeshGradientBackground(colors, 12);
    const bgB = buildMeshGradientBackground(colors, 12);
    const bgC = buildMeshGradientBackground(colors, 99);

    expect(bgA).toBe(bgB);
    expect(bgA).not.toBe(bgC);
    expect(bgA.match(/radial-gradient\(/g)).toHaveLength(6);
  });

  it('picks readable contrast text and infers theme mode', () => {
    expect(pickContrastText('#c7ff2e')).toBe('#111318');
    expect(pickContrastText('#0a0a0a')).toBe('#f8fafc');
    expect(inferThemeMode('#f4f2ee')).toBe('light');
    expect(inferThemeMode('#120e0c')).toBe('dark');
  });

  it('maps Gitora tokens using oklab only (no oklch)', () => {
    const preset = THEME_BUILDER_PRESETS[0].config;
    const css = generateThemeCss(preset);

    for (const token of [
      '--app-bg:',
      '--paper-light:',
      '--paper:',
      '--white:',
      '--surface:',
      '--surface-soft:',
      '--surface-strong:',
      '--header-bg:',
      '--graph-bg:',
      '--ink:',
      '--ink-rgb:',
      '--muted:',
      '--line:',
      '--branch-main:',
      '--selection-bg:',
      '--selection-ink:',
    ]) {
      expect(css).toContain(token);
    }

    expect(css).toContain('in oklab');
    expect(css).not.toContain('in oklch');
    expect(css).toContain('[class*="bg-[#261732]"]:not(button):not(a):not([data-gitora-sidebar]):not([data-login-brand-badge])');
    expect(css).toContain('[data-login-brand-badge]');
    expect(css).toContain('[class*="bg-[var(--selection-bg)]"] [class*="text-[#7D7482]"]');
    expect(css).toContain('[class*="bg-[#1D1226]"]');
  });

  it('generates transparent shell, blur, and reduced-transparency fallback for mesh mode', () => {
    const meshPreset = THEME_BUILDER_PRESETS[1].config; // flame (mesh)
    const css = generateThemeCss(meshPreset);

    expect(css).toContain('--app-bg: transparent;');
    expect(css).toContain('--graph-bg: transparent;');
    expect(css).toContain(`backdrop-filter: blur(${meshPreset.backdropBlur}px);`);
    expect(css).toContain('@media (prefers-reduced-transparency: reduce)');
    expect(css).toContain('backdrop-filter: none !important;');
  });

  it('normalizes and safely parses saved config from storage', () => {
    expect(readSavedThemeBuilderConfig(null)).toBeNull();
    expect(readSavedThemeBuilderConfig('{bad')).toBeNull();

    const normalized = normalizeThemeBuilderConfig({
      mode: 'light',
      background: '#fff',
      surfaceOpacity: 5,
      backdropBlur: 99,
      meshGrain: 120,
      wallpaperKind: 'mesh',
    });

    expect(normalized.background).toBe('#ffffff');
    expect(normalized.surfaceOpacity).toBe(25);
    expect(normalized.backdropBlur).toBe(32);
    expect(normalized.meshGrain).toBe(60);
    expect(normalized.wallpaperKind).toBe('mesh');
  });

  it('returns a referentially stable snapshot from getActiveThemeBuilderConfig', () => {
    const store = new Map<string, string>();
    const prevLocalStorage = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
    });

    try {
      saveThemeBuilderConfig(THEME_BUILDER_PRESETS[1].config);
      expect(store.has(THEME_BUILDER_STORAGE_KEY)).toBe(true);
      const first = getActiveThemeBuilderConfig();
      const second = getActiveThemeBuilderConfig();
      expect(first).not.toBeNull();
      expect(first).toBe(second);
    } finally {
      saveThemeBuilderConfig(null);
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: prevLocalStorage,
      });
    }
  });
});
