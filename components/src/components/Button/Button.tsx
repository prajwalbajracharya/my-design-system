import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import {
  ButtonContent,
  ButtonLoader,
  type ButtonSize,
  type IconLayout,
} from '../../internal/ButtonContent/ButtonContent';
import './Button.css';

export type ButtonVariant =
  | 'primary'
  | 'secondary-prominent'
  | 'secondary-subtle'
  | 'tertiary-prominent'
  | 'tertiary-subtle';

export type { ButtonSize, IconLayout };

export interface ButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Visible label. With iconLayout "only" it becomes the accessible name and is hidden visually. Required either way. */
  children: ReactNode;
  /** Figma property "Type". */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** An icon element, e.g. an SVG that uses currentColor. */
  icon?: ReactNode;
  /** Where the icon sits. Defaults to "start" when an icon is given, otherwise "none". */
  iconLayout?: IconLayout;
  /** Shows the three-dot loader, keeps the width, blocks clicks and sets aria-busy. */
  loading?: boolean;
  disabled?: boolean;
}

const loaderColor = {
  primary: 'inverse',
  'secondary-prominent': 'prominent',
  'secondary-subtle': 'subtle',
  'tertiary-prominent': 'prominent',
  'tertiary-subtle': 'subtle',
} as const;

export function Button({
  children,
  variant = 'primary',
  size = 'standard',
  icon,
  iconLayout,
  loading = false,
  disabled = false,
  type = 'button',
  className,
  onClick,
  ...rest
}: ButtonProps) {
  const layout: IconLayout = icon ? (iconLayout ?? 'start') : 'none';
  const inactive = disabled || loading;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={[
        'ds-button',
        `ds-button--${variant}`,
        `ds-button--${size}`,
        layout === 'only' && 'ds-button--icon-only',
        !inactive && 'ds-button--interactive',
        disabled && 'ds-button--disabled',
        loading && 'ds-button--loading',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ButtonContent label={children} icon={icon} iconLayout={layout} size={size} hidden={loading} />
      {loading && (
        <>
          <span className="ds-button__loader">
            <ButtonLoader size={size} color={loaderColor[variant]} />
          </span>
          <span className="ds-visually-hidden">{children}</span>
        </>
      )}
    </button>
  );
}
