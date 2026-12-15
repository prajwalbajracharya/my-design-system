import type { ComponentPropsWithRef, ReactNode } from 'react';
import { FormField } from '../../internal/FormField/FormField';
import type { FieldForceState } from '../TextInput/TextInput';
import '../../internal/FieldBox/FieldBox.css';

export interface TextareaProps extends Omit<ComponentPropsWithRef<'textarea'>, 'children'> {
  /** Figma "Label". Names the textarea. Without it, pass aria-label. */
  label?: ReactNode;
  /** Adds a red asterisk to the label and sets the native `required`. */
  required?: boolean;
  /** Text behind the info icon next to the label. The icon shows only when this is set. */
  info?: string;
  /** Accessible name of the info button. Default "More information". */
  infoLabel?: string;
  /** Figma "Helper text". Keep it to two lines at most. */
  helperText?: ReactNode;
  /** Figma "Error". `true` turns the border and helper text red; a string or node also replaces the helper text. */
  error?: boolean | ReactNode;
  /** Resize handle. Default `vertical` (as drawn); `none` hides it. */
  resize?: 'vertical' | 'none';
  /** Applied to the outer wrapper (label + box + helper). */
  className?: string;
  /** Docs and stories only: show Hover or Focused statically. */
  'data-force-state'?: FieldForceState;
}

/** Multi-line text entry: same chrome and states as Text Input, grows by the resize handle. */
export function Textarea({
  label, required, info, infoLabel, helperText, error, resize = 'vertical', className, style, disabled, id,
  'aria-describedby': describedBy, 'data-force-state': forceState, ...textarea
}: TextareaProps) {
  const hasError = error != null && error !== false;
  return (
    <FormField
      className={['ds-textarea', className].filter(Boolean).join(' ')}
      style={style}
      id={id}
      label={label}
      required={required}
      info={info}
      infoLabel={infoLabel}
      helperText={helperText}
      error={error}
      disabled={disabled}
      describedBy={describedBy}
    >
      {(a11y) => (
        <textarea
          rows={2}
          {...textarea}
          {...a11y}
          disabled={disabled}
          data-field-state={forceState}
          className={['ds-field-box', 'ds-field-box--multiline', hasError && 'ds-field-box--error', disabled && 'ds-field-box--disabled'].filter(Boolean).join(' ')}
          style={resize === 'none' ? { resize: 'none' } : undefined}
        />
      )}
    </FormField>
  );
}
