import type { ComponentPropsWithRef, ReactNode } from 'react';
import { FormField } from '../../internal/FormField/FormField';
import '../../internal/FieldBox/FieldBox.css';

export type FieldForceState = 'hover' | 'focused';

export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'children'> {
  /** Figma "Label". Names the input. Without it, pass aria-label. */
  label?: ReactNode;
  /** Adds a red asterisk to the label and sets the native `required` (announced by screen readers). */
  required?: boolean;
  /** Text behind the info icon next to the label. The icon shows only when this is set. */
  info?: string;
  /** Accessible name of the info button. Default "More information". */
  infoLabel?: string;
  /** Figma "Helper text". Keep it to two lines at most. */
  helperText?: ReactNode;
  /** Figma "Error". `true` turns the border and helper text red; a string or node also replaces the helper text. */
  error?: boolean | ReactNode;
  /** Figma "Compact": 32px box instead of 40px. Default false. */
  compact?: boolean;
  /** Figma "Leading icon" (e.g. mail). Decorative. */
  leadingIcon?: ReactNode;
  /** Applied to the outer wrapper (label + box + helper). */
  className?: string;
  /** Docs and stories only: show Hover or Focused statically. */
  'data-force-state'?: FieldForceState;
}

/** Single-line text entry with label, optional info, leading icon and helper text. */
export function TextInput({
  label, required, info, infoLabel, helperText, error, compact = false, leadingIcon, className, style, disabled, id,
  'aria-describedby': describedBy, 'data-force-state': forceState, ...input
}: TextInputProps) {
  const hasError = error != null && error !== false;
  return (
    <FormField
      className={['ds-text-input', className].filter(Boolean).join(' ')}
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
        <div
          className={['ds-field-box', compact && 'ds-field-box--compact', hasError && 'ds-field-box--error', disabled && 'ds-field-box--disabled'].filter(Boolean).join(' ')}
          data-field-state={forceState}
          onMouseDown={(e) => {
            // Clicks on the padding or the icon put the caret in the input, like a native field.
            if (e.target !== e.currentTarget && !(e.target as Element).closest('.ds-field-box__icon')) return;
            e.preventDefault();
            (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.focus();
          }}
        >
          {leadingIcon && <span className="ds-field-box__icon" aria-hidden="true">{leadingIcon}</span>}
          <input type="text" {...input} {...a11y} disabled={disabled} className="ds-field-box__input" />
        </div>
      )}
    </FormField>
  );
}
