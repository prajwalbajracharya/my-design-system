import type { ComponentPropsWithRef } from 'react';
import { useInputRef } from '../SelectionControl/useIndeterminate';
import '../SelectionControl/SelectionControl.css';
import './CheckboxBox.css';

export type ForceState = 'hover' | 'pressed' | 'focused';

export interface CheckboxBoxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children'> {
  /** Shows the dash. Sets input.indeterminate, so assistive tech announces "mixed". Wins over checked visually. */
  indeterminate?: boolean;
  /** Docs/stories only: show a state statically. */
  forceState?: ForceState;
}

/**
 * INTERNAL base part (Figma: hidden checkbox box). The bare 20px box with its halo and focus ring, wrapping a real
 * <input type="checkbox">. Not exported: use the public Checkbox.
 */
export function CheckboxBox({ indeterminate = false, forceState, className, style, ref, ...input }: CheckboxBoxProps) {
  const inputRef = useInputRef(indeterminate, ref);
  return (
    <span
      className={['ds-sc', 'ds-sc--halo', 'ds-checkbox-box', className].filter(Boolean).join(' ')}
      style={style}
      data-force-state={forceState}
      data-indeterminate={indeterminate || undefined}
    >
      <input {...input} ref={inputRef} type="checkbox" className="ds-sc__input" />
      <span className="ds-checkbox-box__box" aria-hidden="true">
        <svg className="ds-checkbox-box__check" viewBox="0 0 16 16" fill="none">
          <path d="M3.5 8.25 6.5 11.25 12.5 4.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className="ds-checkbox-box__dash" viewBox="0 0 16 16" fill="none">
          <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
    </span>
  );
}
