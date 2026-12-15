/**
 * INTERNAL. Not exported from the package.
 * The chrome around a field, shared by Text Input and Textarea: label (with required asterisk and info button),
 * the control, and helper text that turns red in error. Wires the accessibility: the <label> names the control
 * (htmlFor), the helper text describes it (aria-describedby), error sets aria-invalid.
 */
import { useId, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { InfoIcon } from '../../icons/InfoIcon';
import './FormField.css';

export interface FieldA11y {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  required?: boolean;
}

export interface FormFieldProps {
  /** Renders the control. Spread the ids onto the native <input> or <textarea>. */
  children: (a11y: FieldA11y) => ReactElement;
  /** Id of the control. Generated when omitted. */
  id?: string;
  label?: ReactNode;
  required?: boolean;
  /** Text behind the info icon. The icon shows only when this is set. */
  info?: string;
  /** Accessible name of the info button. Default "More information". */
  infoLabel?: string;
  helperText?: ReactNode;
  /** true = error styling on helperText; text/node = error message shown in place of helperText. */
  error?: boolean | ReactNode;
  disabled?: boolean;
  /** Extra ids to describe the control, kept alongside the helper text. */
  describedBy?: string;
  className?: string;
  style?: CSSProperties;
}

export function FormField({
  children, id: idProp, label, required, info, infoLabel = 'More information', helperText, error, disabled,
  describedBy, className, style,
}: FormFieldProps) {
  const auto = useId();
  const id = idProp ?? `${auto}-control`;
  const hasError = error != null && error !== false;
  const message = hasError && error !== true ? error : helperText;
  const helperId = message != null ? `${id}-helper` : undefined;
  const infoId = `${id}-info`;
  const control = children({
    id,
    'aria-describedby': [describedBy, helperId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': hasError ? true : undefined,
    required: required || undefined,
  });
  return (
    <div className={['ds-form-field', hasError && 'ds-form-field--error', disabled && 'ds-form-field--disabled', className].filter(Boolean).join(' ')} style={style}>
      {(label != null || info) && (
        <div className="ds-form-field__label-row">
          {label != null && (
            <label className="ds-form-field__label" htmlFor={id}>
              {label}
              {required && <span className="ds-form-field__required" aria-hidden="true">*</span>}
            </label>
          )}
          {info && (
            <>
              <button type="button" className="ds-form-field__info" aria-label={infoLabel} aria-describedby={infoId} title={info}>
                <InfoIcon />
              </button>
              <span id={infoId} hidden>{info}</span>
            </>
          )}
        </div>
      )}
      {control}
      {message != null && <div id={helperId} className="ds-form-field__helper">{message}</div>}
    </div>
  );
}
