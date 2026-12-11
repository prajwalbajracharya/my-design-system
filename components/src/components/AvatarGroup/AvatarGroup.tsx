import type { ComponentPropsWithRef } from 'react';
import { Avatar } from '../Avatar/Avatar';
import './AvatarGroup.css';

/** Figma property "Size": SM 28, MD 36, LG 40 px (the Avatar sizes of the same name). */
export type AvatarGroupSize = 'sm' | 'md' | 'lg';
export const AVATAR_GROUP_SIZES: AvatarGroupSize[] = ['sm', 'md', 'lg'];

export interface AvatarGroupPerson {
  name: string;
  src?: string;
  initials?: string;
}

export interface AvatarGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Everyone in the group, in display order. */
  people: AvatarGroupPerson[];
  /** Figma "Size". Default `md`. */
  size?: AvatarGroupSize;
  /**
   * Most circles to show, counting the "+N" chip. Default 3. With more people than this, the group shows
   * `max - 1` avatars plus "+N" (Figma "Overflow" = True). Figma's Overflow property is derived, not set.
   */
  max?: number;
  /** Accessible name of the group. Default "{n} people". */
  label?: string;
  /** Screen-reader text of the "+N" chip. Default "{n} more: {names}". Override to translate. */
  moreLabel?: (count: number, names: string[]) => string;
}

const defaultMore = (n: number, names: string[]) => `${n} more: ${names.join(', ')}`;

/** Avatar Group: overlapping avatars for a small set of people, with a "+N" chip when there are more. Non-interactive. */
export function AvatarGroup({ people, size = 'md', max = 3, label, moreLabel = defaultMore, className, ...rest }: AvatarGroupProps) {
  const limit = Math.max(1, max);
  const overflow = people.length > limit;
  const visible = overflow ? people.slice(0, limit - 1) : people;
  const hidden = overflow ? people.slice(limit - 1) : [];
  return (
    <div
      role="group"
      aria-label={label ?? `${people.length} ${people.length === 1 ? 'person' : 'people'}`}
      {...rest}
      className={['ds-avatar-group', `ds-avatar-group--${size}`, className].filter(Boolean).join(' ')}
    >
      {visible.map((p, i) => (
        <Avatar key={i} className="ds-avatar-group__item" name={p.name} src={p.src} initials={p.initials} size={size} />
      ))}
      {overflow ? (
        <span
          role="img"
          aria-label={moreLabel(hidden.length, hidden.map((p) => p.name))}
          title={hidden.map((p) => p.name).join(', ')}
          className={['ds-avatar', `ds-avatar--${size}`, 'ds-avatar-group__item', 'ds-avatar-group__overflow'].join(' ')}
        >
          <span aria-hidden="true">+{hidden.length}</span>
        </span>
      ) : null}
    </div>
  );
}
