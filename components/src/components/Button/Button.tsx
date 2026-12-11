import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import {
  ButtonContent,
  type ButtonSize,
  type IconLayout,
} from '../../internal/ButtonContent/ButtonContent';
import { LoadingBubbles } from '../LoadingBubbles/LoadingBubbles';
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
  /**
   * Destructive set (Figma: Destructive button). Uses the `danger` colour role.
   * Only Primary, Secondary and Tertiary exist in it: Prominent and Subtle collapse to the same
   * destructive Secondary / Tertiary look.
   */
  destructive?: boolean;
  /** Shows the three-dot loader, keeps the width, blocks clicks and sets aria-busy. */
  loading?: boolean;
  disabled?: boolean;
}

const loaderColor = {
  primary: 'inverse',
  'secondary-prominent': 'core',
  'secondary-subtle': 'neutral',
  'tertiary-prominent': 'core',
  'tertiary-subtle': 'neutral',
} as const;

/**
 * Loader size: the Loading Bubbles size of the same name. Icon-only buttons are square, so they step one
 * size down to fit (Standard bubbles are 44px wide, wider than a 40px square). [needs input: confirm]
 */
const loaderSize = (size: ButtonSize, layout: IconLayout): ButtonSize =>
  layout !== 'only' ? size : size === 'standard' ? 'compact' : 'ultra-compact';

/** Destructive has three types only; Prominent and Subtle map to the same one. */
type DestructiveType = 'primary' | 'secondary' | 'tertiary';
const destructiveType = (variant: ButtonVariant): DestructiveType =>
  variant === 'primary' ? 'primary' : variant.startsWith('secondary') ? 'secondary' : 'tertiary';

export function Button({
  children,
  variant = 'primary',
  size = 'standard',
  icon,
  iconLayout,
  destructive = false,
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
        destructive ? `ds-button--destructive-${destructiveType(variant)}` : `ds-button--${variant}`,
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
            <LoadingBubbles decorative size={loaderSize(size, layout)} color={destructive ? (variant === 'primary' ? 'inverse' : 'danger') : loaderColor[variant]} />
          </span>
          <span className="ds-visually-hidden">{children}</span>
        </>
      )}
    </button>
  );
}
