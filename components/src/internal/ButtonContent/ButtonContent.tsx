/**
 * INTERNAL. Not exported from the package.
 * The "button content" base component: label + icon in one of four layouts,
 * coloured by one of four content colours, at one of three sizes.
 * Button composes it; other components (e.g. Split button, Icon button) may too.
 */
import type { ReactNode } from 'react';
import './ButtonContent.css';

export type ButtonSize = 'standard' | 'compact' | 'ultra-compact';
export type IconLayout = 'none' | 'start' | 'end' | 'only';
/** Inverse = on a strong fill. Subtle = neutral text. Prominent = core colour. Danger = danger colour (destructive). Disabled = disabled text. */
export type ContentColor = 'inverse' | 'subtle' | 'prominent' | 'danger' | 'disabled';

export interface ButtonContentProps {
  label: ReactNode;
  icon?: ReactNode;
  iconLayout?: IconLayout;
  size?: ButtonSize;
  /** Omit inside Button: Button sets the colour per type and state through CSS. */
  color?: ContentColor;
  /** Hides the content visually but keeps its width (used while loading). */
  hidden?: boolean;
}

export function ButtonContent({
  label,
  icon,
  iconLayout = 'none',
  size = 'standard',
  color,
  hidden = false,
}: ButtonContentProps) {
  const layout = icon ? iconLayout : 'none';
  const iconEl =
    layout !== 'none' ? (
      <span className="ds-button-content__icon" aria-hidden="true">
        {icon}
      </span>
    ) : null;

  return (
    <span
      className={[
        'ds-button-content',
        `ds-button-content--${size}`,
        `ds-button-content--icon-${layout}`,
        color && `ds-button-content--${color}`,
        hidden && 'ds-button-content--hidden',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {layout === 'start' && iconEl}
      {layout === 'only' ? (
        <>
          {iconEl}
          <span className="ds-visually-hidden">{label}</span>
        </>
      ) : (
        <span className="ds-button-content__label">{label}</span>
      )}
      {layout === 'end' && iconEl}
    </span>
  );
}

export interface ButtonLoaderProps {
  size?: ButtonSize;
  /** `ai` is loader-only (AI Tag Loading): component-color-background-loading-bubble-ai. */
  color?: Exclude<ContentColor, 'disabled'> | 'ai';
}

/** INTERNAL. Three-dot loader shown in the Loading state. */
export function ButtonLoader({ size = 'standard', color }: ButtonLoaderProps) {
  return (
    <span
      className={['ds-button-loader', `ds-button-loader--${size}`, color && `ds-button-loader--${color}`]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      <span className="ds-button-loader__dot" />
      <span className="ds-button-loader__dot" />
      <span className="ds-button-loader__dot" />
    </span>
  );
}
