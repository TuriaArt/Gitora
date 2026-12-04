import React from 'react';
import { RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import {
  THEME_BUILDER_PRESETS,
  inferThemeMode,
  type MeshColors,
  type ThemeBuilderConfig,
  type WallpaperKind,
} from '../../lib/themeBuilder';

interface ThemeBuilderSectionProps {
  config: ThemeBuilderConfig;
  isActive: boolean;
  onChange: (next: ThemeBuilderConfig) => void;
  onResetToStandard: () => void;
}

const COLOR_SLOTS: readonly {
  key: keyof Pick<
    ThemeBuilderConfig,
    'background' | 'sidebar' | 'surface' | 'accent' | 'foreground'
  >;
  label: string;
}[] = [
  { key: 'background', label: 'Основной фон' },
  { key: 'sidebar', label: 'Сайдбар' },
  { key: 'surface', label: 'Панели и карточки' },
  { key: 'accent', label: 'Акцент' },
  { key: 'foreground', label: 'Текст' },
];

const WALLPAPER_OPTIONS: readonly { value: WallpaperKind; label: string }[] = [
  { value: 'none', label: 'Однотонный' },
  { value: 'mesh', label: 'Mesh Gradient' },
];

export const ThemeBuilderSection: React.FC<ThemeBuilderSectionProps> = ({
  config,
  isActive,
  onChange,
  onResetToStandard,
}) => {
  const updatePatch = (patch: Partial<ThemeBuilderConfig>) => {
    const next: ThemeBuilderConfig = { ...config, ...patch };
    if (patch.background && /^#[0-9a-f]{6}$/iu.test(patch.background.trim())) {
      next.mode = inferThemeMode(patch.background);
    }
    onChange(next);
  };

  const updateMeshColor = (index: 0 | 1 | 2 | 3, value: string) => {
    const nextColors = [...config.meshColors] as MeshColors;
    nextColors[index] = value;
    updatePatch({ meshColors: nextColors });
  };

  const handleRandomizeMesh = () => {
    const nextSeed = Math.floor(Math.random() * 9998) + 1;
    updatePatch({ meshSeed: nextSeed });
  };

  const isMesh = config.wallpaperKind === 'mesh';

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-3.5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-[var(--branch-main)]" />
          <h3 className="text-xs font-bold">Конструктор тем</h3>
          {isActive && (
            <span className="rounded-full bg-[var(--selection-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--selection-ink)]">
              Активна
            </span>
          )}
        </div>
        {isActive && (
          <button
            type="button"
            onClick={onResetToStandard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-strong)]"
          >
            <RotateCcw size={12} />
            Сбросить на стандартную тему Gitora
          </button>
        )}
      </div>

      <div className="space-y-2">
        <div className="text-xs font-medium text-[var(--muted)]">
          Стартовые пресеты
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {THEME_BUILDER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(preset.config)}
              className="group flex flex-col items-start gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2.5 text-left transition-colors hover:border-[var(--branch-main)]"
            >
              <div className="flex w-full items-center gap-1">
                <span
                  className="size-3.5 rounded-full border border-[var(--line)]"
                  style={{ backgroundColor: preset.config.background }}
                />
                <span
                  className="size-3.5 rounded-full border border-[var(--line)]"
                  style={{ backgroundColor: preset.config.sidebar }}
                />
                <span
                  className="size-3.5 rounded-full border border-[var(--line)]"
                  style={{ backgroundColor: preset.config.surface }}
                />
                <span
                  className="ml-auto size-3.5 rounded-full"
                  style={{ backgroundColor: preset.config.accent }}
                />
              </div>
              <div className="text-xs font-semibold text-[var(--ink)]">
                {preset.name}
              </div>
              <div className="line-clamp-1 text-[11px] text-[var(--muted)]">
                {preset.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {COLOR_SLOTS.map((slot) => (
          <label
            key={slot.key}
            className="flex items-center justify-between gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
          >
            <span className="text-xs font-medium text-[var(--ink)]">
              {slot.label}
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={/^#[0-9a-f]{6}$/iu.test(config[slot.key]) ? config[slot.key] : '#000000'}
                onChange={(event) => updatePatch({ [slot.key]: event.target.value })}
                className="size-6 cursor-pointer rounded border border-[var(--line)] bg-transparent p-0"
                aria-label={slot.label}
              />
              <input
                type="text"
                value={config[slot.key]}
                onChange={(event) => updatePatch({ [slot.key]: event.target.value })}
                className="h-7 w-20 rounded border border-[var(--line)] bg-[var(--surface-soft)] px-1.5 font-mono text-xs text-[var(--ink)]"
                aria-label={`${slot.label} HEX`}
              />
            </div>
          </label>
        ))}
      </div>

      <div className="space-y-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--ink)]">
            Режим фона
          </span>
          <div className="flex gap-1">
            {WALLPAPER_OPTIONS.map((option) => {
              const selected = config.wallpaperKind === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updatePatch({ wallpaperKind: option.value })}
                  className={`h-7 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-transparent bg-[var(--selection-bg)] text-[var(--selection-ink)]'
                      : 'border-[var(--line)] bg-[var(--surface-soft)] text-[var(--ink)] hover:bg-[var(--surface-strong)]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {isMesh && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--line)] bg-[var(--surface-soft)] px-3 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[var(--muted)]">
                  Цвета градиента:
                </span>
                {([0, 1, 2, 3] as const).map((idx) => (
                  <input
                    key={idx}
                    type="color"
                    value={config.meshColors[idx]}
                    onChange={(event) => updateMeshColor(idx, event.target.value)}
                    className="size-6 cursor-pointer rounded border border-[var(--line)] bg-transparent p-0"
                    aria-label={`Цвет меш-градиента ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleRandomizeMesh}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-strong)]"
              >
                <Shuffle size={13} />
                Рандомизировать
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs">
                <span className="flex justify-between text-[var(--muted)]">
                  <span>Яркость фона</span>
                  <span className="font-mono">{config.wallpaperOpacity}%</span>
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={config.wallpaperOpacity}
                  onChange={(event) =>
                    updatePatch({ wallpaperOpacity: Number(event.target.value) })
                  }
                  className="accent-[var(--branch-main)]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="flex justify-between text-[var(--muted)]">
                  <span>Прозрачность панелей</span>
                  <span className="font-mono">{config.surfaceOpacity}%</span>
                </span>
                <input
                  type="range"
                  min={25}
                  max={100}
                  value={config.surfaceOpacity}
                  onChange={(event) =>
                    updatePatch({ surfaceOpacity: Number(event.target.value) })
                  }
                  className="accent-[var(--branch-main)]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="flex justify-between text-[var(--muted)]">
                  <span>Размытие (Blur)</span>
                  <span className="font-mono">{config.backdropBlur}px</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={config.backdropBlur}
                  onChange={(event) =>
                    updatePatch({ backdropBlur: Number(event.target.value) })
                  }
                  className="accent-[var(--branch-main)]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="flex justify-between text-[var(--muted)]">
                  <span>Зернистость (Grain)</span>
                  <span className="font-mono">{config.meshGrain}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={config.meshGrain}
                  onChange={(event) =>
                    updatePatch({ meshGrain: Number(event.target.value) })
                  }
                  className="accent-[var(--branch-main)]"
                />
              </label>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
