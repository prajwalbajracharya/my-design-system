import type { ComponentPropsWithRef, ReactNode } from 'react';
import { ListIcon } from '../../icons/ListIcon';
import './Counter.css';

/** Figma property "Type". */
export type CounterVariant = 'prominent' | 'subtle';
/** Figma property "Semantic". Warning maps to the pending tokens. */
export type CounterSemantic = 'success' | 'warning' | 'critical' | 'core' | 'neutral';
export const COUNTER_VARIANTS: CounterVariant[] = ['prominent', 'subtle'];
export const COUNTER_SEMANTICS: CounterSemantic[] = ['success', 'warning', 'critical', 'core', 'neutral'];

export interface CounterProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** The number to show. */
  count: number;
  /** Figma "Type". Default `subtle`. */
  variant?: CounterVariant;
  /** Figma "Semantic". Default `neutral`. */
  semantic?: CounterSemantic;
  /** Above this, the counter shows "{max}+". Default 99. */
  max?: number;
  /** Leading icon. Default: list icon. Pass `null` for no icon. Decorative. */
  icon?: ReactNode | null;
  /**
   * What is being counted, read by screen readers, e.g. `(n) => \`${n} open tasks\``. Default "{n} items".
   * The visible number alone doesn't say what it counts.
   */
  label?: (count: number) => string;
}

const defaultLabel = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`;

/** Counter: a small pill showing how many items something holds (a list icon plus a number). Non-interactive. */
export function Counter({
  count, variant = 'subtle', semantic = 'neutral', max = 99, icon, label = defaultLabel, className, ...rest
}: CounterProps) {
  const shown = count > max ? `${max}+` : String(count);
  const glyph = icon === undefined ? <ListIcon /> : icon;
  return (
    <span
      role="img"
      aria-label={label(count)}
      {...rest}
      className={['ds-counter', `ds-counter--${variant}`, `ds-counter--${semantic}`, className].filter(Boolean).join(' ')}
    >
      {glyph ? <span className="ds-counter__icon" aria-hidden="true">{glyph}</span> : null}
      <span className="ds-counter__value" aria-hidden="true">{shown}</span>
    </span>
  );
}
