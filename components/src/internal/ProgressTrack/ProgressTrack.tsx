import type { HTMLAttributes } from 'react';
import './ProgressTrack.css';

/** Colour of the filled part. Tones map to alias tokens in ProgressTrack.css. */
export type ProgressTrackTone = 'core' | 'pending' | 'danger' | 'success' | 'stepper';
/** Thickness: standard 8px, compact 4px, segment = stepper segment height (6px). */
export type ProgressTrackThickness = 'standard' | 'compact' | 'segment';

export interface ProgressTrackProps extends HTMLAttributes<HTMLDivElement> {
  /** Filled share, 0 to 100. Clamped. */
  percent: number;
  tone?: ProgressTrackTone;
  thickness?: ProgressTrackThickness;
  /** Stepper only: the current step's track uses the lighter core track colour. */
  emphasis?: boolean;
  /** Unknown length: a short fill slides along the track. `percent` is ignored. */
  indeterminate?: boolean;
}

/**
 * INTERNAL base component (not exported from the package): the rounded track and its fill.
 * Shared by Progress Bar and Stepper. Purely visual: the parent supplies the ARIA.
 */
export function ProgressTrack({ percent, tone = 'core', thickness = 'standard', emphasis, indeterminate, className, ...rest }: ProgressTrackProps) {
  const p = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  return (
    <div
      {...rest}
      className={[
        'ds-progress-track',
        `ds-progress-track--${tone}`,
        `ds-progress-track--${thickness}`,
        emphasis ? 'ds-progress-track--emphasis' : null,
        indeterminate ? 'ds-progress-track--indeterminate' : null,
        className,
      ].filter(Boolean).join(' ')}
    >
      <div className="ds-progress-track__fill" style={indeterminate ? undefined : { width: `${p}%` }} />
    </div>
  );
}
