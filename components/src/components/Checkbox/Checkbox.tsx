import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CheckboxBox, type ForceState } from '../../internal/CheckboxBox/CheckboxBox';
import { ChoiceField } from '../../internal/ChoiceField/ChoiceField';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children'> {
  /** Figma "Checkbox Item". Names the checkbox. Without it, pass aria-label. */
  label?: ReactNode;
  /** Figma "Secondary text". Read as the checkbox's description. */
  description?: ReactNode;
  /** Figma "Indeterminate": some, not all, children are selected. Shows a dash and is announced as "mixed". */
  indeterminate?: boolean;
  /** Docs and stories only: show Hover, Pressed or Focused statically. */
  'data-force-state'?: ForceState;
}

/** Lets a person select any number of options, or turn one setting on that takes effect on submit. */
export function Checkbox({ label, description, indeterminate, className, style, disabled, 'data-force-state': forceState, ...input }: CheckboxProps) {
  return (
    <ChoiceField
      className={['ds-checkbox', className].filter(Boolean).join(' ')}
      style={style}
      label={label}
      description={description}
      disabled={disabled}
      controlSize="var(--component-selection-control-slot-size)"
      control={(a11y) => <CheckboxBox {...a11y} {...input} disabled={disabled} indeterminate={indeterminate} forceState={forceState} />}
    />
  );
}
