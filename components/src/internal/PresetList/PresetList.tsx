import { useEffect, useRef, type KeyboardEvent, type Ref } from 'react';
import { ChevronRightIcon } from '../../icons/ChevronIcons';
import { DropdownItem } from '../DropdownItem/DropdownItem';
import './PresetList.css';

export interface PresetListItem {
  id: string;
  label: string;
  /** Shows a chevron: opens or goes with the calendar. */
  expandable?: boolean;
}

export interface PresetListProps {
  items: PresetListItem[];
  selected: string | null;
  /** The row whose calendar is open next to the list. */
  expanded?: string | null;
  onSelect: (id: string) => void;
  /** menu: a list that acts at once (separate). listbox: a choice inside the calendar panel (integrated). */
  role: 'menu' | 'listbox';
  'aria-label': string;
  autoFocus?: boolean;
  id?: string;
  /** First row with a chevron: the calendar lines up with it. */
  expandableRef?: Ref<HTMLDivElement>;
}

/** INTERNAL. The presets, drawn with the Dropdown's own rows. */
export function PresetList({ items, selected, expanded, onSelect, role, autoFocus, id, expandableRef, ...rest }: PresetListProps) {
  const list = useRef<HTMLDivElement>(null);
  const tabStop = Math.max(0, items.findIndex((i) => i.id === (expanded ?? selected)));
  const rows = () => Array.from(list.current?.children ?? []) as HTMLElement[];
  useEffect(() => { if (autoFocus) rows()[tabStop]?.focus({ preventScroll: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: KeyboardEvent<HTMLElement>, i: number, item: PresetListItem) => {
    const n = items.length;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const to: Record<string, number> = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 };
    if (e.key in to) rows()[to[e.key]]?.focus();
    else if (e.key === 'Enter' || e.key === ' ' || (role === 'menu' && item.expandable && e.key === (rtl ? 'ArrowLeft' : 'ArrowRight'))) onSelect(item.id);
    else return;
    e.preventDefault();
  };

  const firstExpandable = items.findIndex((i) => i.expandable);
  return (
    <div {...rest} ref={list} id={id} role={role} className="ds-preset-list">
      {items.map((item, i) => {
        const on = item.id === selected;
        return (
          <DropdownItem
            key={item.id}
            ref={i === firstExpandable ? expandableRef : undefined}
            label={item.label}
            meta={item.expandable ? <ChevronRightIcon /> : undefined}
            selected={on}
            active={item.id === expanded}
            tabIndex={i === tabStop ? 0 : -1}
            data-preset={item.id}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => onKeyDown(e, i, item)}
            {...(role === 'menu' && {
              role: 'menuitemradio',
              'aria-selected': undefined,
              'aria-checked': on,
              ...(item.expandable && { 'aria-haspopup': 'dialog' as const, 'aria-expanded': item.id === expanded }),
            })}
          />
        );
      })}
    </div>
  );
}
