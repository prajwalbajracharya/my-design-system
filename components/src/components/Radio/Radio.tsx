import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { ForceState } from '../../internal/CheckboxBox/CheckboxBox';
import { RadioDot } from '../../internal/RadioDot/RadioDot';
import { ChoiceField } from '../../internal/ChoiceField/ChoiceField';

export interface RadioProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children'> {
  /** Figma "Radio Item". Names the radio. Without it, pass aria-label. */
  label?: ReactNode;
  /** Figma "Secondary text". Read as the radio's description. */
  description?: ReactNode;
  /** Radios with the same name form one group: arrow keys move between them, one can be selected. */
  name?: string;
  /** Docs and stories only: show Hover, Pressed or Focused statically. */
  'data-force-state'?: ForceState;
}

/** Lets a person pick exactly one option from a short list. Put a group in a <fieldset> with a <legend>. */
export function Radio({ label, description, className, style, disabled, 'data-force-state': forceState, ...input }: RadioProps) {
  return (
    <ChoiceField
      className={['ds-radio', className].filter(Boolean).join(' ')}
      style={style}
      label={label}
      description={description}
      disabled={disabled}
      controlSize="var(--component-selection-control-slot-size)"
      control={(a11y) => <RadioDot {...a11y} {...input} disabled={disabled} forceState={forceState} />}
    />
  );
}
