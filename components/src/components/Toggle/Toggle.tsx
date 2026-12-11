import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { ForceState } from '../../internal/CheckboxBox/CheckboxBox';
import { ToggleSwitch } from '../../internal/ToggleSwitch/ToggleSwitch';
import { ChoiceField, type LabelPosition } from '../../internal/ChoiceField/ChoiceField';

export type ToggleLabelPosition = LabelPosition;

export interface ToggleProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children' | 'role'> {
  /** Figma "Toggle Item". Names the switch. Without it, pass aria-label. */
  label?: ReactNode;
  /** Figma "Secondary text". Read as the switch's description. */
  description?: ReactNode;
  /** Figma property "Label": Right (switch first) or Left (text first). */
  labelPosition?: ToggleLabelPosition;
  /** Docs and stories only: show Hover, Pressed or Focused statically. */
  'data-force-state'?: ForceState;
}

/** Turns one setting on or off, taking effect immediately. Announced as a switch (role="switch"). */
export function Toggle({ label, description, labelPosition = 'right', className, style, disabled, 'data-force-state': forceState, ...input }: ToggleProps) {
  return (
    <ChoiceField
      className={['ds-toggle', className].filter(Boolean).join(' ')}
      style={style}
      label={label}
      description={description}
      labelPosition={labelPosition}
      disabled={disabled}
      controlSize="var(--component-toggle-track-height)"
      control={(a11y) => <ToggleSwitch {...a11y} {...input} disabled={disabled} forceState={forceState} />}
    />
  );
}
