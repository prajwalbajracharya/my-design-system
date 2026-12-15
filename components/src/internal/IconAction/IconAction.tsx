/**
 * INTERNAL. Not exported from the package.
 * A small round icon-only button: the remove X of Input Chip and the accept/dismiss buttons of AI Tag "Choice".
 * Size: sm = 16px circle (Input Chip), md = 20px circle (AI Tag). Glyph sizes are fixed per size.
 * Surface: solid = opaque neutral fills on hover/pressed (exact match on the grey chip);
 * transparent = translucent neutral fills (for gradient or unknown backgrounds).
 */
import type { ComponentPropsWithRef, ReactNode } from 'react';
import './IconAction.css';

export interface IconActionProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Accessible name, required: the button shows only an icon. */
  label: string;
  icon: ReactNode;
  size?: 'sm' | 'md';
  surface?: 'solid' | 'transparent';
}

export function IconAction({ label, icon, size = 'sm', surface = 'solid', className, type = 'button', ...rest }: IconActionProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      className={['ds-icon-action', `ds-icon-action--${size}`, `ds-icon-action--${surface}`, className].filter(Boolean).join(' ')}
    >
      <span className="ds-icon-action__icon" aria-hidden="true">{icon}</span>
    </button>
  );
}
