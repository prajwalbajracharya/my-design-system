import {
  useEffect, useId, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactNode,
} from 'react';
import { DropdownItem, type DropdownDensity } from '../../internal/DropdownItem/DropdownItem';
import { Search } from '../Search/Search';
import { DropdownPanel } from './DropdownPanel';
import { DropdownFooter, type DropdownFooterLayout } from './DropdownFooter';

/** Figma "Type". Single: no control, commits on click and closes. Radio / Checkbox: commit on Apply. */
export type DropdownType = 'single' | 'radio' | 'checkbox';
export type { DropdownDensity, DropdownFooterLayout };

export interface DropdownOption {
  value: string;
  label: string;
  /** Second line, density "standard" only. */
  description?: ReactNode;
  /** Right-aligned text on the same line, e.g. a count. */
  meta?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export type DropdownCloseReason = 'escape' | 'select' | 'apply';

export interface DropdownLabels {
  search?: string;
  clearSearch?: string;
  noResults?: string;
  saveAsDefault?: string;
  clear?: string;
  apply?: string;
}

interface DropdownBaseProps {
  options: DropdownOption[];
  /** Names the list (and the search field). Pass this or aria-labelledby. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** Figma "Has Search". */
  search?: boolean;
  /** Controlled search text. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** How options match the query. Default: label contains the query, case-insensitive. Pass false to filter yourself (server search). */
  filter?: ((option: DropdownOption, query: string) => boolean) | false;
  /** Figma "Has Footer". Default: on for radio and checkbox, always off for single. */
  footer?: boolean;
  footerLayout?: DropdownFooterLayout;
  /** Shows "Save as default"; receives the pending selection. */
  onSaveAsDefault?: (value: string[]) => void;
  /** Shows "Clear" (default true). Clear empties the pending selection; Apply commits it. */
  clearable?: boolean;
  onClear?: () => void;
  /** Close requests: Escape, a Single pick, or Apply. The trigger owns open state and focus return. */
  onClose?: (reason: DropdownCloseReason) => void;
  /** Figma density: "compact" = -2 (40px rows, default), "standard" = 0 (allows a second line). */
  density?: DropdownDensity;
  /** Row dividers (off by default). */
  dividers?: boolean;
  /** Width of the trigger, so the panel is at least as wide. */
  triggerWidth?: number | string;
  /** Move focus into the panel on mount (search field, or the list). Default true. */
  autoFocus?: boolean;
  labels?: DropdownLabels;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

export interface DropdownSingleProps extends DropdownBaseProps {
  type?: 'single' | 'radio';
  value?: string | null;
  defaultValue?: string | null;
  /** Called on commit: on click for Single, on Apply for Radio. */
  onValueChange?: (value: string | null) => void;
}
export interface DropdownMultipleProps extends DropdownBaseProps {
  type: 'checkbox';
  value?: string[];
  defaultValue?: string[];
  /** Called on Apply. */
  onValueChange?: (value: string[]) => void;
}
export type DropdownProps = DropdownSingleProps | DropdownMultipleProps;

const toArray = (v: string | string[] | null | undefined): string[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
const defaultFilter = (o: DropdownOption, q: string) => o.label.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase());

/**
 * Dropdown (Figma: Dropdown). A floating list of options with optional search and footer, built on DropdownPanel.
 * Reusable by Select, Combobox, filter menus and similar: it renders the panel only; the trigger, positioning and
 * open state belong to the consumer.
 */
export function Dropdown(props: DropdownProps) {
  const {
    options, search = false, query: queryProp, defaultQuery = '', onQueryChange, filter,
    footerLayout = 'inline', onSaveAsDefault, clearable = true, onClear, onClose,
    density = 'compact', dividers = false, triggerWidth, autoFocus = true, labels = {},
    id: idProp, className, style,
  } = props;
  const type: DropdownType = props.type ?? 'single';
  const multiple = type === 'checkbox';
  const hasFooter = type !== 'single' && (props.footer ?? true);
  const ariaLabel = props['aria-label'];
  const ariaLabelledBy = props['aria-labelledby'];

  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-list`;
  const optId = (i: number) => `${id}-opt-${i}`;

  // ---- committed value (controlled or not) ----
  const controlled = props.value !== undefined;
  const [inner, setInner] = useState<string[]>(() => toArray(props.defaultValue));
  const committed = controlled ? toArray(props.value) : inner;
  const commit = (next: string[]) => {
    if (!controlled) setInner(next);
    if (multiple) (props.onValueChange as ((v: string[]) => void) | undefined)?.(next);
    else (props.onValueChange as ((v: string | null) => void) | undefined)?.(next[0] ?? null);
  };

  // ---- pending selection (radio / checkbox commit on Apply) ----
  const [draft, setDraft] = useState<string[]>(committed);
  const committedKey = committed.join('\u0000');
  useEffect(() => { setDraft((d) => (sameSet(d, committed) ? d : committed)); }, [committedKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = type === 'single' ? committed : draft;

  // ---- search ----
  const [innerQuery, setInnerQuery] = useState(defaultQuery);
  const query = queryProp ?? innerQuery;
  const setQuery = (q: string) => {
    if (queryProp === undefined) setInnerQuery(q);
    onQueryChange?.(q);
  };
  const visible = useMemo(() => {
    if (!search || !query || filter === false) return options;
    const f = filter ?? defaultFilter;
    return options.filter((o) => f(o, query));
  }, [options, search, query, filter]);
  const empty = visible.length === 0;

  // ---- active (highlighted) option ----
  const enabled = (i: number) => i >= 0 && i < visible.length && !visible[i].disabled;
  const firstActive = () => {
    const sel = visible.findIndex((o) => !o.disabled && shown.includes(o.value));
    return sel >= 0 ? sel : visible.findIndex((o) => !o.disabled);
  };
  const [active, setActive] = useState<number>(() => firstActive());
  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => { setActive(query ? visible.findIndex((o) => !o.disabled) : firstActive()); }, [query, visible.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (from: number, step: 1 | -1) => {
    for (let i = from + step; i >= 0 && i < visible.length; i += step) if (enabled(i)) return i;
    return from;
  };
  const first = () => move(-1, 1);
  const last = () => move(visible.length, -1);

  // keep the active row in view inside the list slot
  const bodyRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const body = bodyRef.current, row = rowRefs.current[active];
    if (!body || !row || !keyboard) return;
    const top = row.offsetTop, bottom = top + row.offsetHeight;
    if (top < body.scrollTop) body.scrollTop = active === first() ? 0 : top;
    else if (bottom > body.scrollTop + body.clientHeight) body.scrollTop = bottom - body.clientHeight;
  }, [active, keyboard]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- choosing ----
  const choose = (i: number) => {
    if (!enabled(i)) return;
    const v = visible[i].value;
    setActive(i);
    if (type === 'single') {
      commit([v]);
      onClose?.('select');
    } else if (type === 'radio') {
      setDraft([v]);
    } else {
      setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]));
    }
  };
  const apply = () => {
    commit(draft);
    onClose?.('apply');
  };
  const clear = () => {
    setDraft([]);
    onClear?.();
  };

  // ---- type-ahead (list focus only; in the search field typing filters) ----
  const typed = useRef({ text: '', at: 0 });
  const typeAhead = (ch: string) => {
    const now = Date.now();
    typed.current = { text: (now - typed.current.at > 500 ? '' : typed.current.text) + ch.toLocaleLowerCase(), at: now };
    const t = typed.current.text;
    const start = t.length === 1 ? active + 1 : active;
    for (let k = 0; k < visible.length; k++) {
      const i = (start + k) % visible.length;
      if (enabled(i) && visible[i].label.toLocaleLowerCase().startsWith(t)) return setActive(i);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const inList = e.currentTarget.getAttribute('role') === 'listbox';
    const nav = (i: number) => { e.preventDefault(); setKeyboard(true); setActive(i); };
    switch (e.key) {
      case 'ArrowDown': return nav(active < 0 ? first() : move(active, 1));
      case 'ArrowUp': return nav(active < 0 ? last() : move(active, -1));
      case 'Home': if (inList) nav(first()); return;
      case 'End': if (inList) nav(last()); return;
      case 'PageDown': return nav(Math.min(last(), move(Math.min(active + 9, visible.length), -1)));
      case 'PageUp': return nav(Math.max(first(), move(Math.max(active - 9, -1), 1)));
      case 'Enter':
        if (active >= 0) { e.preventDefault(); setKeyboard(true); choose(active); }
        return;
      case ' ':
        if (inList && active >= 0) { e.preventDefault(); setKeyboard(true); choose(active); }
        return;
      case 'Escape':
        e.preventDefault();
        onClose?.('escape');
        return;
      default:
        if (inList && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { setKeyboard(true); typeAhead(e.key); }
    }
  };

  // ---- focus on open ----
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!autoFocus) return;
    (search ? searchRef.current : listRef.current)?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const activeId = active >= 0 && active < visible.length ? optId(active) : undefined;
  const control = type === 'single' ? 'none' : type;
  const nameProps = ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : { 'aria-label': ariaLabel };

  return (
    <DropdownPanel
      id={id}
      className={className}
      style={style}
      triggerWidth={triggerWidth}
      holdHeight={search && query !== ''}
      bodyRef={bodyRef}
      data-keyboard={keyboard ? '' : undefined}
      onPointerMove={() => keyboard && setKeyboard(false)}
      search={search && (
        <Search
          compact
          showSubmit={false}
          ref={searchRef}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          {...(ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : { 'aria-label': ariaLabel ?? labels.search ?? 'Search' })}
          placeholder={labels.search ?? 'Search'}
          clearLabel={labels.clearSearch}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
        />
      )}
      footer={hasFooter && (
        <DropdownFooter
          layout={footerLayout}
          disabled={empty}
          labels={labels}
          onSaveAsDefault={onSaveAsDefault ? () => onSaveAsDefault(draft) : undefined}
          onClear={clearable ? clear : undefined}
          onApply={apply}
        />
      )}
    >
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        className="ds-dropdown__list"
        {...nameProps}
        aria-multiselectable={multiple || undefined}
        aria-activedescendant={search ? undefined : activeId}
        tabIndex={search ? -1 : 0}
        data-dividers={dividers || undefined}
        onKeyDown={search ? undefined : onKeyDown}
      >
        {visible.map((o, i) => (
          <DropdownItem
            key={o.value}
            ref={(el) => { rowRefs.current[i] = el; }}
            id={optId(i)}
            label={o.label}
            description={o.description}
            meta={o.meta}
            icon={o.icon}
            control={control}
            density={density}
            selected={shown.includes(o.value)}
            active={i === active}
            disabled={o.disabled}
            onPointerMove={() => { if (!o.disabled && i !== active) setActive(i); }}
            onMouseDown={(e) => e.preventDefault() /* keep focus in the search field / list */}
            onClick={() => choose(i)}
          />
        ))}
      </div>
      {empty && <p className="ds-dropdown__empty" role="status">{labels.noResults ?? 'No results'}</p>}
    </DropdownPanel>
  );
}
