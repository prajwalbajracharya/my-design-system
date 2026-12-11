import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { ProgressTrack, type ProgressTrackTone } from '../../internal/ProgressTrack/ProgressTrack';
import { WarningIcon } from '../../icons/WarningIcon';
import { ErrorIcon } from '../../icons/ErrorIcon';
import { CheckIcon } from '../../icons/CheckIcon';
import './ProgressBar.css';

/** Figma property "Semantic". Info uses the core (primary) role. */
export type ProgressBarSemantic = 'info' | 'warning' | 'error' | 'success';
/** Figma property "Size". */
export type ProgressBarSize = 'standard' | 'compact';
/** Figma property "Label layout": Label Top, Label Bottom, Big Number. */
export type ProgressBarLabelLayout = 'top' | 'bottom' | 'big-number';

export interface ProgressBarAction {
  /** Short verb, e.g. "Retry". */
  label: string;
  onClick: () => void;
}

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What is progressing, e.g. "Document upload". Also the progress bar's accessible name. */
  label: string;
  /** Current value, 0 to `max`. */
  value: number;
  /** Default 100. */
  max?: number;
  semantic?: ProgressBarSemantic;
  size?: ProgressBarSize;
  labelLayout?: ProgressBarLabelLayout;
  /**
   * Replaces the default value text ("70% complete" in Label Top/Bottom, "70%" in Big Number).
   * Use for counts, e.g. "3 of 5 files".
   */
  valueText?: string;
  /** Helper or status line under the bar, e.g. "1 minute remaining", "Connection lost. Retrying…". */
  helperText?: ReactNode;
  /** Optional inline action at the end of the helper line, e.g. Retry for an error. */
  action?: ProgressBarAction;
}

const toneFor: Record<ProgressBarSemantic, ProgressTrackTone> = {
  info: 'core',
  warning: 'pending',
  error: 'danger',
  success: 'success',
};
const iconFor: Record<ProgressBarSemantic, ReactNode> = {
  info: null,
  warning: <WarningIcon />,
  error: <ErrorIcon />,
  success: <CheckIcon />,
};

export function ProgressBar({
  label,
  value,
  max = 100,
  semantic = 'info',
  size = 'standard',
  labelLayout = 'top',
  valueText,
  helperText,
  action,
  className,
  ...rest
}: ProgressBarProps) {
  const id = useId();
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(safeMax, Math.max(0, Number.isFinite(value) ? value : 0));
  const percent = Math.round((clamped / safeMax) * 100);
  const bigNumber = labelLayout === 'big-number';
  const shownValue = valueText ?? (bigNumber ? `${percent}%` : `${percent}% complete`);
  const labelId = `${id}-label`;
  const helperId = `${id}-helper`;
  const hasHelper = (helperText != null && helperText !== '') || action != null;

  const track = (
    <ProgressTrack
      className="ds-progress-bar__track"
      percent={percent}
      tone={toneFor[semantic]}
      thickness={size}
      role="progressbar"
      aria-labelledby={labelId}
      aria-describedby={hasHelper ? helperId : undefined}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={valueText ?? `${percent}%`}
    />
  );

  const header = (
    <div className="ds-progress-bar__header">
      <span id={labelId} className="ds-progress-bar__label">{label}</span>
      <span className="ds-progress-bar__value" aria-hidden="true">{shownValue}</span>
    </div>
  );

  const helper = hasHelper ? (
    <div className="ds-progress-bar__helper">
      {/* Live region: status changes (warning, error, success) are announced without moving focus. */}
      <span id={helperId} className="ds-progress-bar__message" aria-live="polite">
        {iconFor[semantic] ? <span className="ds-progress-bar__icon">{iconFor[semantic]}</span> : null}
        <span>{helperText}</span>
      </span>
      {action ? (
        <button type="button" className="ds-progress-bar__action" onClick={action.onClick}>
          {action.label}
        </button>
      ) : null}
    </div>
  ) : null;

  return (
    <div
      {...rest}
      className={[
        'ds-progress-bar',
        `ds-progress-bar--${semantic}`,
        `ds-progress-bar--${size}`,
        `ds-progress-bar--${labelLayout}`,
        className,
      ].filter(Boolean).join(' ')}
    >
      {labelLayout === 'top' ? (
        <>
          {header}
          {track}
          {helper}
        </>
      ) : labelLayout === 'bottom' ? (
        <>
          {track}
          <div className="ds-progress-bar__text">
            {header}
            {helper}
          </div>
        </>
      ) : (
        <>
          <span className="ds-progress-bar__big" aria-hidden="true">{shownValue}</span>
          {track}
          <div className="ds-progress-bar__text">
            <span id={labelId} className="ds-progress-bar__label">{label}</span>
            {helper}
          </div>
        </>
      )}
    </div>
  );
}
