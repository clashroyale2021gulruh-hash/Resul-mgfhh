import type { CSSProperties } from 'react';
import type { ClockMaterial, FrameOverlayMode } from '../data/catalog';

export interface UnifiedSurfaceOptions {
  material: ClockMaterial;
  accentColor: string;
  brightBackdrop?: boolean;
  calmReadingLight?: boolean;
}

/**
 * Единый язык материалов между экраном блокировки и будущим лаунчером.
 * Использует лёгкие предрасчитанные градиенты и 1px Rim-Light вместо тяжёлого blur.
 */
export function getUnifiedSurfaceStyle({
  material,
  accentColor,
  brightBackdrop = false,
  calmReadingLight = false,
}: UnifiedSurfaceOptions): CSSProperties {
  const rimTop = calmReadingLight ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.34)';
  const rimSide = calmReadingLight ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.13)';
  const baseDark = brightBackdrop ? 'rgba(11, 15, 23, 0.88)' : 'rgba(14, 18, 28, 0.76)';

  switch (material) {
    case 'liquid-glass':
      return {
        background: `linear-gradient(155deg, rgba(255,255,255,${calmReadingLight ? 0.08 : 0.16}) 0%, ${baseDark} 48%, rgba(12,16,26,0.82) 100%)`,
        boxShadow: `inset 0 1px 0 ${rimTop}, inset 0 0 0 1px ${rimSide}`,
      };
    case 'frosted-satin':
      return {
        background: brightBackdrop
          ? 'linear-gradient(180deg, rgba(16, 20, 30, 0.92) 0%, rgba(12, 15, 22, 0.90) 100%)'
          : 'linear-gradient(180deg, rgba(24, 29, 42, 0.88) 0%, rgba(13, 17, 25, 0.88) 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.10)',
      };
    case 'brushed-chrome':
      return {
        background: `linear-gradient(132deg, rgba(255,255,255,${calmReadingLight ? 0.10 : 0.22}) 0%, rgba(22,27,38,0.86) 36%, rgba(255,255,255,${calmReadingLight ? 0.05 : 0.11}) 52%, rgba(11,15,23,0.92) 100%)`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,${calmReadingLight ? 0.20 : 0.44}), inset 0 0 0 1px rgba(226,232,240,0.20)`,
      };
    case 'ghost-rim':
      return {
        background: 'rgba(8, 11, 18, 0.42)',
        boxShadow: `inset 0 0 0 1.25px ${calmReadingLight ? 'rgba(255,255,255,0.20)' : `${accentColor}AA`}`,
      };
    case 'adaptive-tint':
    default:
      return {
        background: `linear-gradient(145deg, ${accentColor}26 0%, ${baseDark} 58%, rgba(10, 14, 22, 0.84) 100%)`,
        boxShadow: `inset 0 1px 0 ${rimTop}, inset 0 0 0 1px ${accentColor}38`,
      };
  }
}

export interface CompositionalLightPoint {
  id: string;
  label: string;
  style: CSSProperties;
}

/**
 * Направляющие световые точки и ореолы, привязанные к геометрии экрана:
 * кромка сверху, гребень арки/сферы/волны и стык глубины за часами.
 */
export function getCompositionalLightPoints(
  frameOverlay: FrameOverlayMode,
  accentColor: string,
  specularColor: string,
  calmReadingLight: boolean
): CompositionalLightPoint[] {
  const topEdgeGlow: CompositionalLightPoint = {
    id: 'top-edge',
    label: 'Свечение верхней кромки',
    style: {
      top: '-64px',
      left: '50%',
      width: '280px',
      height: '136px',
      transform: 'translateX(-50%)',
      background: `radial-gradient(ellipse at center, ${
        calmReadingLight ? 'rgba(255,232,200,0.14)' : specularColor
      } 0%, transparent 72%)`,
    },
  };

  const layerSeamGlow: CompositionalLightPoint = {
    id: 'layer-seam',
    label: 'Блик на стыке слоёв',
    style: {
      top: '214px',
      left: '50%',
      width: '260px',
      height: '28px',
      transform: 'translateX(-50%)',
      background: `radial-gradient(ellipse at center, ${
        calmReadingLight ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.36)'
      } 0%, ${accentColor}22 45%, transparent 74%)`,
    },
  };

  const crestHalo: CompositionalLightPoint =
    frameOverlay === 'arch'
      ? {
          id: 'arch-crest',
          label: 'Ореол на вершине арки',
          style: {
            top: '68px',
            left: '50%',
            width: '180px',
            height: '88px',
            transform: 'translateX(-50%)',
            background: `radial-gradient(circle, ${specularColor} 0%, transparent 68%)`,
          },
        }
      : frameOverlay === 'sphere'
        ? {
            id: 'sphere-crest',
            label: 'Блик на контуре сферы',
            style: {
              top: '76px',
              right: '28px',
              width: '110px',
              height: '110px',
              background: `radial-gradient(circle, rgba(255,255,255,0.36) 0%, ${accentColor}24 45%, transparent 72%)`,
            },
          }
        : frameOverlay === 'wave'
          ? {
              id: 'wave-crest',
              label: 'Акцент на гребне волны',
              style: {
                top: '374px',
                left: '34px',
                width: '148px',
                height: '80px',
                background: `radial-gradient(ellipse at center, ${accentColor}52 0%, transparent 72%)`,
              },
            }
          : {
              id: 'clock-rim-halo',
              label: 'Ореол вокруг цифр',
              style: {
                top: '110px',
                right: '36px',
                width: '128px',
                height: '128px',
                background: `radial-gradient(circle, ${accentColor}38 0%, transparent 70%)`,
              },
            };

  return [topEdgeGlow, crestHalo, layerSeamGlow];
}
