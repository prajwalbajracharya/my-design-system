import { useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import { CheckboxBox } from '../CheckboxBox/CheckboxBox';
import { RadioDot } from '../RadioDot/RadioDot';
import './DropdownItem.css';

export type DropdownItemControl = 'none' | 'radio' | 'checkbox';
export type DropdownDensity = 'compact' | 'standard';

export interface DropdownItemProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  label: ReactNode;
  /** Second line. Shown only at density "standard" (Figma density 0). */
  description?: ReactNode;
  /** Right-aligned text on the same line (Figma "row subtext"), e.g. a count or shortcut. */
  meta?: ReactNode;
  /** Leading icon, after the control. */
  icon?: ReactNode;
  control?: DropdownItemControl;
  selected?: boolean;
  /** The keyboard / pointer highlight (aria-activedescendant target). */
  active?: boolean;
  disabled?: boolean;
  density?: DropdownDensity;
  /** Docs and stories only: show Hover, Pressed or Focused (keyboard highlight) statically. */
  forceState?: 'hover' | 'pressed' | 'focused';
}

/**
 * INTERNAL list row of the Dropdown (Figma: list item). Renders role="option"; the checkbox / radio drawn inside is
 * decorative (inert, hidden from assistive tech): the option itself carries aria-selected. Not exported: use Dropdown.
 */
export function DropdownItem({
  label, description, meta, icon, control = 'none', selected = false, active = false, disabled = false,
  density = 'compact', forceState, className, onPointerEnter, ...rest
}: DropdownItemProps) {
  const labelRef = useRef<HTMLSpanElement>(null);
  // Truncated labels show the full text in a tooltip. [stand-in: native title until a Tooltip component exists]
  const syncTitle = () => {
    const el = labelRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) el.title = el.textContent ?? '';
    else el.removeAttribute('title');
  };
  return (
    <div
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      {...rest}
      className={['ds-dd-item', `ds-dd-item--${density}`, className].filter(Boolean).join(' ')}
      data-selected={selected || undefined}
      data-active={active || undefined}
      data-disabled={disabled || undefined}
      data-force-state={forceState}
      onPointerEnter={(e) => { syncTitle(); onPointerEnter?.(e); }}
    >
      {control !== 'none' && (
        <span className="ds-dd-item__control" aria-hidden="true" inert>
          {control === 'checkbox'
            ? <CheckboxBox checked={selected} readOnly tabIndex={-1} disabled={disabled} />
            : <RadioDot checked={selected} readOnly tabIndex={-1} disabled={disabled} />}
        </span>
      )}
      {icon && <span className="ds-dd-item__icon" aria-hidden="true">{icon}</span>}
      <span className="ds-dd-item__text">
        <span ref={labelRef} className="ds-dd-item__label">{label}</span>
        {description && density === 'standard' && <span className="ds-dd-item__description">{description}</span>}
      </span>
      {meta != null && <span className="ds-dd-item__meta">{meta}</span>}
    </div>
  );
}
