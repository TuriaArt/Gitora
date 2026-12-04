import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import {
  buildMeshGradientBackground,
  getActiveThemeBuilderConfig,
  subscribeThemeBuilderChange,
} from '../../lib/themeBuilder';

const FILM_GRAIN_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

export function ThemeBackdrop() {
  const config = useSyncExternalStore(
    subscribeThemeBuilderChange,
    getActiveThemeBuilderConfig,
    () => null,
  );

  if (!config || config.wallpaperKind !== 'mesh') return null;
  if (typeof document === 'undefined') return null;

  const {
    background,
    surfaceOpacity,
    wallpaperOpacity,
    meshColors,
    meshSeed,
    meshGrain,
  } = config;

  const scrimAlpha = Math.max(0, Math.round(surfaceOpacity * 0.45));

  return createPortal(
    <div
      data-theme-backdrop
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: meshColors[0],
          backgroundImage: buildMeshGradientBackground(meshColors, meshSeed),
          filter: 'blur(56px) saturate(1.25)',
          transform: 'scale(1.22)',
          opacity: wallpaperOpacity / 100,
        }}
      />
      {meshGrain > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: FILM_GRAIN_SVG_DATA_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '160px 160px',
            mixBlendMode: 'soft-light',
            opacity: Math.min(0.65, (meshGrain / 100) * 0.75),
          }}
        />
      )}
      {scrimAlpha > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: background,
            opacity: scrimAlpha / 100,
          }}
        />
      )}
    </div>,
    document.body,
  );
}
