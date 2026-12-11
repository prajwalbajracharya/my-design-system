import type { ComponentPropsWithRef } from 'react';
import type { ForceState } from '../CheckboxBox/CheckboxBox';
import '../SelectionControl/SelectionControl.css';
import './RadioDot.css';

export interface RadioDotProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children'> {
  /** Docs/stories only: show a state statically. */
  forceState?: ForceState;
}

/**
 * INTERNAL base part (Figma: hidden radio). The bare 20px ring + 12px dot with its halo and focus ring, wrapping a
 * real <input type="radio">. Not exported: use the public Radio.
 */
export function RadioDot({ forceState, className, style, ...input }: RadioDotProps) {
  return (
    <span className={['ds-sc', 'ds-sc--halo', 'ds-radio-dot', className].filter(Boolean).join(' ')} style={style} data-force-state={forceState}>
      <input {...input} type="radio" className="ds-sc__input" />
      <span className="ds-radio-dot__ring" aria-hidden="true">
        <span className="ds-radio-dot__dot" />
      </span>
    </span>
  );
}
