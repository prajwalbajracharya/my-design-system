import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button, type ButtonProps } from '../components/Button/Button';
import { Dropdown, type DropdownProps } from '../components/Dropdown/Dropdown';

/**
 * The Dropdown component renders the panel only; the trigger, position and open state belong to the consumer.
 * This is that wiring for the examples: a Button that opens a Dropdown.
 */
export function MenuButton({ children, button, dropdown, align = 'start' }: {
  children: ReactNode;
  button?: Omit<ButtonProps, 'children' | 'onClick' | 'ref'>;
  dropdown: DropdownProps;
  align?: 'start' | 'end';
}) {
  const [place, setPlace] = useState<CSSProperties | null>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = place !== null;

  const position = () => {
    const r = trigger.current!.getBoundingClientRect();
    const { clientWidth: w, clientHeight: h } = document.documentElement;
    const below = h - r.bottom >= r.top;
    setPlace({
      ...(below ? { top: r.bottom, paddingBlockStart: 'var(--space-stack-xs)' } : { bottom: h - r.top, paddingBlockEnd: 'var(--space-stack-xs)' }),
      ...(align === 'start' ? { left: r.left } : { right: w - r.right }),
    });
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!wrap.current?.contains(e.target as Node)) setPlace(null); };
    // The panel is fixed, so it has to follow its trigger when anything around it scrolls.
    const follow = (e: Event) => { if (!(e.target instanceof Node && wrap.current?.contains(e.target))) position(); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [open]);

  return (
    <span
      ref={wrap}
      onBlur={(e) => { if (e.relatedTarget && !wrap.current?.contains(e.relatedTarget)) setPlace(null); }}
    >
      <Button variant="secondary-subtle" {...button} ref={trigger} aria-haspopup="listbox" aria-expanded={open} onClick={() => (open ? setPlace(null) : position())}>
        {children}
      </Button>
      {place && (
        <div className="ex-menu" style={place}>
          <Dropdown {...dropdown} onClose={(reason) => { dropdown.onClose?.(reason); setPlace(null); trigger.current?.focus(); }} />
        </div>
      )}
    </span>
  );
}
