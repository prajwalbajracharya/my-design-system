import { useCallback, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import './Dropdown.css';

export interface DropdownPanelProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Pinned top region (Figma "Has Search"): usually a compact search field. A divider is drawn under it. */
  search?: ReactNode;
  /** Pinned bottom region (Figma "Has Footer"): usually a DropdownFooter. */
  footer?: ReactNode;
  /** The list slot: the only part that scrolls. Rows inside should be full width. */
  children: ReactNode;
  /** Width of the trigger. The panel is at least this wide and may grow to max(320px, trigger width). */
  triggerWidth?: number | string;
  /** Freeze the current height (e.g. while the person types in search) so the panel does not jump on every keystroke. */
  holdHeight?: boolean;
  /** Ref to the scrolling list slot. */
  bodyRef?: Ref<HTMLDivElement>;
}

/**
 * Dropdown panel container (Figma: Dropdown, container + slots). Brand-agnostic floating surface with an optional
 * pinned search region, a scrolling list slot and an optional pinned footer. Positioning next to a trigger is left to
 * the consumer (Select, Combobox, Menu, Filter...). Use `Dropdown` for the ready-made option list.
 */
export function DropdownPanel({ search, footer, children, triggerWidth, holdHeight = false, bodyRef, className, style, ref, ...rest }: DropdownPanelProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const [moreBelow, setMoreBelow] = useState(false);
  const [held, setHeld] = useState<number | null>(null);

  const measure = useCallback(() => {
    const el = body.current;
    if (el) setMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  }, []);

  useLayoutEffect(() => {
    measure();
    const el = body.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure, children]);

  useLayoutEffect(() => {
    if (holdHeight && held === null && rootRef.current) setHeld(rootRef.current.offsetHeight);
    if (!holdHeight && held !== null) setHeld(null);
  }, [holdHeight, held]);

  const setRoot = (el: HTMLDivElement | null) => {
    rootRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  const setBody = (el: HTMLDivElement | null) => {
    body.current = el;
    if (typeof bodyRef === 'function') bodyRef(el);
    else if (bodyRef) (bodyRef as { current: HTMLDivElement | null }).current = el;
  };

  const tw = typeof triggerWidth === 'number' ? `${triggerWidth}px` : triggerWidth;
  const vars = {
    ...(tw ? { '--ds-dropdown-trigger-width': tw } : null),
    ...(held !== null ? { minHeight: `${held}px` } : null),
    ...style,
  } as CSSProperties;

  return (
    <div
      {...rest}
      ref={setRoot}
      className={['ds-dropdown', className].filter(Boolean).join(' ')}
      style={vars}
      data-has-search={search ? '' : undefined}
      data-has-footer={footer ? '' : undefined}
      data-more-below={moreBelow ? '' : undefined}
    >
      {search && <div className="ds-dropdown__search">{search}</div>}
      <div ref={setBody} className="ds-dropdown__body" onScroll={measure}>
        {children}
      </div>
      {footer}
    </div>
  );
}
