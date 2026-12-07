import type { ComponentPropsWithRef, ReactNode } from 'react';
import { ArrowRightIcon } from '../../icons/ArrowRightIcon';
import './Link.css';

/** Figma property "Style". */
export type LinkVariant = 'standalone' | 'inline';
/** Figma property "Size": LG, MD, SM. */
export type LinkSize = 'lg' | 'md' | 'sm';

export interface LinkProps extends Omit<ComponentPropsWithRef<'a'>, 'children'> {
  /** Link text. Say where the link goes ("View invoice"), not "click here". */
  children: ReactNode;
  /** Standalone: on its own, no underline, trailing arrow. Inline: inside running text, always underlined. */
  variant?: LinkVariant;
  size?: LinkSize;
  /** Where the link goes. Required: a Link without an href is a Button. */
  href: string;
}

export function Link({
  children,
  variant = 'standalone',
  size = 'md',
  className,
  target,
  rel,
  ...rest
}: LinkProps) {
  // New-tab links never get access to window.opener.
  const safeRel = target === '_blank' ? (rel ?? 'noopener noreferrer') : rel;

  return (
    <a
      {...rest}
      target={target}
      rel={safeRel}
      className={['ds-link', `ds-link--${variant}`, `ds-link--${size}`, className].filter(Boolean).join(' ')}
    >
      {variant === 'standalone' ? (
        <>
          <span className="ds-link__label">{children}</span>
          <span className="ds-link__icon">
            <ArrowRightIcon />
          </span>
        </>
      ) : (
        children
      )}
    </a>
  );
}
