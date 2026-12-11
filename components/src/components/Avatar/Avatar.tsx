import { useState, type ComponentPropsWithRef } from 'react';
import './Avatar.css';

/** Figma property "Size": XS 24, SM 28, MD 36, LG 40, XL 48, 2XL 60, 3XL 96, 4XL 144 px. */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
export const AVATAR_SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
export const AVATAR_PX: Record<AvatarSize, number> = { xs: 24, sm: 28, md: 36, lg: 40, xl: 48, '2xl': 60, '3xl': 96, '4xl': 144 };

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** The person's full name. Used for the initials and as the accessible name. */
  name: string;
  /** Figma "Size". Default `md`. */
  size?: AvatarSize;
  /** Initials override. Default: first letter of the first and last word of `name` (one letter at XS). */
  initials?: string;
  /** Optional photo. Falls back to initials if it fails to load. [needs input: image avatars are not in the screenshot] */
  src?: string;
  /** Hide from screen readers when the name is already shown next to the avatar. Default false. */
  decorative?: boolean;
}

/** First letter of the first and last word, upper-cased. Handles one-word names and extra spaces. */
export function getInitials(name: string, max = 2): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const letters = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return letters.map((w) => Array.from(w)[0]).join('').toLocaleUpperCase().slice(0, max);
}

/** Avatar: a person shown as their initials (or photo) in a circle. Non-interactive; wrap it in a button or link to make it one. */
export function Avatar({ name, size = 'md', initials, src, decorative = false, className, ...rest }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const text = (initials ?? getInitials(name)).slice(0, size === 'xs' ? 1 : 2);
  const a11y = decorative ? { 'aria-hidden': true as const } : { role: 'img' as const, 'aria-label': name };
  return (
    <span {...a11y} {...rest} className={['ds-avatar', `ds-avatar--${size}`, className].filter(Boolean).join(' ')}>
      {src && !failed ? (
        <img className="ds-avatar__img" src={src} alt="" onError={() => setFailed(true)} />
      ) : (
        <span className="ds-avatar__initials" aria-hidden="true">{text}</span>
      )}
    </span>
  );
}
