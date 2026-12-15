import type { ComponentPropsWithRef } from 'react';
import './LoadingBubbles.css';

/** Figma "Size". Matches the Button sizes of the same name. */
export type LoadingBubblesSize = 'standard' | 'compact' | 'ultra-compact';
/** Figma "Colour". Inverse = on a strong or dark fill (white in both modes). */
export type LoadingBubblesColor = 'inverse' | 'neutral' | 'core' | 'danger' | 'ai';
/** Figma "Phase": the three animation frames. */
export type LoadingBubblesPhase = 1 | 2 | 3;

export const LOADING_BUBBLES_SIZES: LoadingBubblesSize[] = ['standard', 'compact', 'ultra-compact'];
export const LOADING_BUBBLES_COLORS: LoadingBubblesColor[] = ['inverse', 'neutral', 'core', 'danger', 'ai'];
export const LOADING_BUBBLES_PHASES: LoadingBubblesPhase[] = [1, 2, 3];

export interface LoadingBubblesProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'color'> {
  /** Default `standard`. */
  size?: LoadingBubblesSize;
  /** Default `neutral`. */
  color?: LoadingBubblesColor;
  /**
   * Freezes one frame instead of animating (docs, Figma parity, screenshots). Omit to animate.
   * Under `prefers-reduced-motion: reduce` the animation is always off and Phase 1 shows.
   */
  phase?: LoadingBubblesPhase;
  /**
   * Standalone use: announced to screen readers through `role="status"`. Default "Loading".
   * Ignored when `decorative`.
   */
  label?: string;
  /**
   * Inside another component that already announces its busy state (Button, AI Tag): hides the dots
   * from assistive tech and drops the status role.
   */
  decorative?: boolean;
}

/**
 * Loading Bubbles: three dots whose sizes cycle large, medium, small to show that something is working.
 * The shared loader of the design system: Button, AI Tag and any future component with a busy state use it.
 */
export function LoadingBubbles({
  size = 'standard',
  color = 'neutral',
  phase,
  label = 'Loading',
  decorative = false,
  className,
  ...rest
}: LoadingBubblesProps) {
  const cls = [
    'ds-loading-bubbles',
    `ds-loading-bubbles--${size}`,
    `ds-loading-bubbles--${color}`,
    phase && `ds-loading-bubbles--phase-${phase}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const dots = (
    <>
      <span className="ds-loading-bubbles__slot"><span className="ds-loading-bubbles__dot" /></span>
      <span className="ds-loading-bubbles__slot"><span className="ds-loading-bubbles__dot" /></span>
      <span className="ds-loading-bubbles__slot"><span className="ds-loading-bubbles__dot" /></span>
    </>
  );
  if (decorative) {
    return <span {...rest} className={cls} aria-hidden="true">{dots}</span>;
  }
  return (
    <span role="status" {...rest} className={cls}>
      <span className="ds-loading-bubbles__dots" aria-hidden="true">{dots}</span>
      <span className="ds-loading-bubbles__label">{label}</span>
    </span>
  );
}
