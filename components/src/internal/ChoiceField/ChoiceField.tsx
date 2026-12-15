import { useId, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import './ChoiceField.css';

export type LabelPosition = 'right' | 'left';

export interface ChoiceFieldProps {
  /** Renders the base part. Receives the ids the input must point at. */
  control: (a11y: { 'aria-labelledby'?: string; 'aria-describedby'?: string }) => ReactElement;
  label?: ReactNode;
  description?: ReactNode;
  labelPosition?: LabelPosition;
  /** Height of the control's slot, so the first text line centres on it. */
  controlSize: string;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * INTERNAL layout shared by Checkbox, Radio and Toggle: a <label> row with the base part and a text column
 * (label + secondary text). The input is named by the label span only (aria-labelledby) and described by the
 * secondary text (aria-describedby), so the description is not read twice as part of the name.
 */
export function ChoiceField({ control, label, description, labelPosition = 'right', controlSize, disabled, className, style }: ChoiceFieldProps) {
  const id = useId();
  const labelId = label != null ? `${id}-label` : undefined;
  const descId = description != null ? `${id}-desc` : undefined;
  const text =
    label != null || description != null ? (
      <span className="ds-choice__text">
        {label != null && <span id={labelId} className="ds-choice__label">{label}</span>}
        {description != null && <span id={descId} className="ds-choice__description">{description}</span>}
      </span>
    ) : null;
  const ctrl = control({ 'aria-labelledby': labelId, 'aria-describedby': descId });
  return (
    <label
      className={['ds-choice', `ds-choice--label-${labelPosition}`, disabled && 'ds-choice--disabled', className].filter(Boolean).join(' ')}
      style={{ ...style, ['--ds-choice-control-size' as string]: controlSize }}
    >
      {labelPosition === 'left' ? <>{text}{ctrl}</> : <>{ctrl}{text}</>}
    </label>
  );
}
