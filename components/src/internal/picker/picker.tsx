/**
 * INTERNAL. What Date Picker, Date Range Picker and Time Picker share: a popover placed next to its trigger, a modal for
 * small screens, closing on an outside press, and the choice between popover and modal.
 */
import {
  useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type ComponentPropsWithRef, type ReactNode, type RefObject,
} from 'react';
import './picker.css';

/** auto = modal on small screens, popover otherwise. */
export type PickerPresentation = 'auto' | 'popover' | 'modal';

/** Below this the calendar opens as a modal. [needs input: replace with a breakpoint token once they exist] */
const SMALL = '(max-width: 599px), (max-height: 479px)';
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(SMALL);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
export function useIsModal(presentation: PickerPresentation) {
  const small = useSyncExternalStore(subscribe, () => window.matchMedia(SMALL).matches, () => false);
  return presentation === 'auto' ? small : presentation === 'modal';
}

/** Value that can be controlled (`value`) or not (`defaultValue`). */
export function useControlled<T>(value: T | undefined, initial: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [own, setOwn] = useState(initial);
  const current = value !== undefined ? value : own;
  return [current, (v) => { if (value === undefined) setOwn(v); onChange?.(v); }];
}

/** Calls onLeave when the person presses, or moves focus, outside the root while open. Spread the result on the root. */
export function useLeave(root: RefObject<HTMLElement | null>, open: boolean, onLeave: () => void) {
  const latest = useRef(onLeave);
  useEffect(() => { latest.current = onLeave; });
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (root.current && !e.composedPath().includes(root.current)) latest.current(); };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  }, [open, root]);
  return {
    onBlur: (e: React.FocusEvent) => {
      const to = e.relatedTarget as Node | null;
      if (open && to && !root.current?.contains(to)) latest.current();
    },
  };
}

export interface PickerPopoverProps extends ComponentPropsWithRef<'div'> {
  /** The element the popover sits next to. */
  anchor: RefObject<HTMLElement | null>;
  /** below the anchor, or beside it (a submenu). Flips when there is no room. */
  side?: 'below' | 'beside';
  /** Which edge of the anchor to line up with, for side "below". */
  align?: 'start' | 'end';
  /** For side "beside": the element whose top edge the popover lines up with. Default: the anchor. */
  alignTop?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * Uses the native Popover API, so the panel is in the browser's top layer: never clipped by a scrolling or
 * overflow-hidden parent, no z-index needed. It stays next to the trigger in the DOM, so Tab order and theme just work.
 */
export function PickerPopover({ anchor, side = 'below', align = 'start', alignTop, className, children, ...rest }: PickerPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, a = anchor.current;
    if (!el || !a) return;
    el.showPopover?.();
    const place = () => {
      const r = a.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(el).getPropertyValue('--component-date-picker-panel-gap')) || 0;
      const rtl = getComputedStyle(a).direction === 'rtl';
      const { clientWidth: vw, clientHeight: vh } = document.documentElement;
      const w = el.offsetWidth, h = el.offsetHeight;
      let left: number, top: number;
      if (side === 'below') {
        left = (align === 'start') !== rtl ? r.left : r.right - w;
        top = r.bottom + gap;
        if (top + h > vh - gap && r.top - gap - h >= gap) top = r.top - gap - h;
      } else {
        const right = r.right + gap, before = r.left - gap - w;
        const fitsRight = right + w <= vw - gap, fitsLeft = before >= gap;
        left = (rtl ? fitsLeft || !fitsRight : !fitsRight && fitsLeft) ? before : right;
        top = (alignTop?.current ?? a).getBoundingClientRect().top;
      }
      el.style.left = `${Math.max(gap, Math.min(left, vw - w - gap))}px`;
      el.style.top = `${Math.max(gap, Math.min(top, vh - h - gap))}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    ro.observe(a);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [anchor, side, align, alignTop]);
  return <div {...rest} ref={ref} popover="manual" className={['ds-picker-popover', className].filter(Boolean).join(' ')}>{children}</div>;
}

/** Centred modal on the page scrim. Native <dialog>: traps focus and makes the page behind inert. */
export function PickerModal({ onDismiss, children, ...rest }: ComponentPropsWithRef<'dialog'> & { onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog
      {...rest}
      ref={ref}
      className="ds-picker-modal"
      onCancel={(e) => { e.preventDefault(); onDismiss(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onDismiss(); }}
    >
      {children}
    </dialog>
  );
}
