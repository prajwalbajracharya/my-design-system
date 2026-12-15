import type { ComponentPropsWithRef, CSSProperties } from 'react';
import './Skeleton.css';

/** Figma "Shape". */
export type SkeletonShape = 'rectangle' | 'circle' | 'text';
/** Text size the bar stands in for: SM 12px, MD 14px, LG 16px (bar height = font size). */
export type SkeletonTextSize = 'sm' | 'md' | 'lg';

export const SKELETON_SHAPES: SkeletonShape[] = ['rectangle', 'circle', 'text'];
export const SKELETON_TEXT_SIZES: SkeletonTextSize[] = ['sm', 'md', 'lg'];

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Default `rectangle`. */
  shape?: SkeletonShape;
  /** Text only. Default `md`. */
  size?: SkeletonTextSize;
  /** Text only: number of bars. The last of several is shorter. Default 1. */
  lines?: number;
  /**
   * Any CSS length. Defaults: rectangle 80px, circle 24px, text 100% (fills its container).
   * Match the content it stands in for.
   */
  width?: CSSProperties['width'];
  /** Rectangle only. Default 40px. Circle uses `width` for both sides; text height comes from `size`. */
  height?: CSSProperties['height'];
  /** Turns the pulse off (it is always off under prefers-reduced-motion). */
  static?: boolean;
}

/**
 * Skeleton: a grey placeholder in the shape of content that is still loading.
 * Always hidden from assistive tech: the region that is loading sets `aria-busy="true"` and announces it.
 */
export function Skeleton({
  shape = 'rectangle',
  size = 'md',
  lines = 1,
  width,
  height,
  static: isStatic = false,
  className,
  style,
  ...rest
}: SkeletonProps) {
  const cls = (extra?: string) =>
    ['ds-skeleton', `ds-skeleton--${shape}`, shape === 'text' && `ds-skeleton--text-${size}`, isStatic && 'ds-skeleton--static', extra]
      .filter(Boolean)
      .join(' ');

  if (shape === 'text') {
    const n = Math.max(1, Math.floor(lines));
    return (
      <span {...rest} aria-hidden="true" className={['ds-skeleton-text', className].filter(Boolean).join(' ')}
        style={{ width, ...style }}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={cls(n > 1 && i === n - 1 ? 'ds-skeleton--last' : undefined)} />
        ))}
      </span>
    );
  }

  const dims: CSSProperties =
    shape === 'circle' ? { width, height: width } : { width, height };
  return <span {...rest} aria-hidden="true" className={cls(className)} style={{ ...dims, ...style }} />;
}
