import type { ComponentPropsWithRef } from 'react';
import type { ForceState } from '../CheckboxBox/CheckboxBox';
import '../SelectionControl/SelectionControl.css';
import './ToggleSwitch.css';

export interface ToggleSwitchProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children' | 'role'> {
  /** Docs/stories only: show a state statically. */
  forceState?: ForceState;
}

/**
 * INTERNAL base part (Figma: hidden toggle switch). The bare 36×20 track + 16px thumb with its focus ring, wrapping a
 * real <input type="checkbox" role="switch">, so it is announced as a switch (on/off). Not exported: use Toggle.
 */
export function ToggleSwitch({ forceState, className, style, ...input }: ToggleSwitchProps) {
  return (
    <span className={['ds-sc', 'ds-toggle-switch', className].filter(Boolean).join(' ')} style={style} data-force-state={forceState}>
      <input {...input} type="checkbox" role="switch" className="ds-sc__input" />
      <span className="ds-toggle-switch__track" aria-hidden="true">
        <span className="ds-toggle-switch__thumb" />
      </span>
    </span>
  );
}
