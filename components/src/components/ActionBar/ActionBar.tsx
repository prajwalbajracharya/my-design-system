import {
  useRef,
  useState,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Button } from '../Button/Button';
import { CloseIcon } from '../../icons/CloseIcon';
import './ActionBar.css';

export interface ActionBarAction {
  /** Stable key. */
  id: string;
  /** Accessible name, also the tooltip text. Required: the action shows an icon only. */
  label: string;
  /** Icon element, e.g. an SVG that uses currentColor. */
  icon: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  /** Set when the action opens a menu (e.g. "More"): adds aria-haspopup="menu". */
  opensMenu?: boolean;
  /** For a menu action: whether its menu is open (aria-expanded). */
  expanded?: boolean;
}

export interface ActionBarProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  /** How many items are selected. */
  count: number;
  /** Text for the count. Defaults to "{count} selected". Pass a function to localize. */
  countLabel?: (count: number) => ReactNode;
  /** The icon actions, in order. Keep to about 5; put the rest behind a "More" action. */
  actions: ActionBarAction[];
  /** Called by the close button and by Escape. Usually clears the selection. */
  onClose: () => void;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Accessible name of the toolbar. */
  'aria-label'?: string;
}

const defaultCountLabel = (n: number) => `${n} selected`;

export function ActionBar({
  count,
  countLabel = defaultCountLabel,
  actions,
  onClose,
  closeLabel = 'Clear selection',
  'aria-label': ariaLabel = 'Selection actions',
  className,
  onKeyDown,
  onFocus,
  ...rest
}: ActionBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Roving tab index: the toolbar is one Tab stop; arrow keys move between its buttons.
  const [active, setActive] = useState(0);

  const items = () =>
    Array.from(rootRef.current?.querySelectorAll<HTMLButtonElement>('[data-ds-action-bar-item]:not(:disabled)') ?? []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    const list = items();
    const current = list.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    let next = current;
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (current + 1) % list.length;
    else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = (current - 1 + list.length) % list.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    else return;
    event.preventDefault();
    list[next].focus();
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    const index = Number((event.target as HTMLElement).dataset.dsActionBarItem);
    if (!Number.isNaN(index)) setActive(index);
  };

  // If the active item became disabled, fall back to the first enabled one (the close button is always enabled).
  const all = [...actions.map((a) => !a.disabled), true];
  const tabStop = all[active] ? active : all.indexOf(true);

  return (
    <div
      {...rest}
      ref={rootRef}
      role="toolbar"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      className={['ds-action-bar', className].filter(Boolean).join(' ')}
    >
      <span className="ds-action-bar__count" role="status" aria-live="polite" aria-atomic="true">
        {countLabel(count)}
      </span>
      <span className="ds-action-bar__actions">
        {actions.map((action, i) => (
          <Button
            key={action.id}
            data-ds-action-bar-item={i}
            variant="tertiary-subtle"
            size="compact"
            icon={action.icon}
            iconLayout="only"
            title={action.label}
            disabled={action.disabled}
            aria-haspopup={action.opensMenu ? 'menu' : undefined}
            aria-expanded={action.opensMenu ? Boolean(action.expanded) : undefined}
            tabIndex={i === tabStop ? 0 : -1}
            onClick={action.onClick}
            className="ds-action-bar__item"
          >
            {action.label}
          </Button>
        ))}
      </span>
      <span className="ds-action-bar__divider" aria-hidden="true" />
      <Button
        data-ds-action-bar-item={actions.length}
        variant="tertiary-subtle"
        size="compact"
        icon={<CloseIcon />}
        iconLayout="only"
        title={closeLabel}
        tabIndex={tabStop === actions.length ? 0 : -1}
        onClick={onClose}
        className="ds-action-bar__item ds-action-bar__close"
      >
        {closeLabel}
      </Button>
    </div>
  );
}
