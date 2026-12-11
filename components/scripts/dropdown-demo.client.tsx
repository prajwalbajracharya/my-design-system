/** Live playground for the Dropdown review page. Bundled into docs/dropdown.html by build-docs-dropdown.tsx. */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Dropdown, type DropdownType } from '../src/components/Dropdown/Dropdown';
import { Button } from '../src/components/Button/Button';

const options = ['Canada', 'Chile', 'China', 'Denmark', 'Egypt', 'Finland', 'France', 'Germany', 'India', 'Japan', 'Kenya', 'Mexico', 'Norway', 'Peru']
  .map((label) => ({ value: label.toLowerCase(), label }));

function Demo({ type }: { type: DropdownType }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string[]>([]);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const text = value.length ? value.map((v) => options.find((o) => o.value === v)?.label).join(', ') : 'Choose countries';
  return (
    <div style={{ position: 'relative', display: 'inline-block', alignSelf: 'flex-start' }}>
      <Button ref={trigger} variant="secondary-subtle" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {`${type[0].toUpperCase()}${type.slice(1)}: ${text}`}
      </Button>
      {open && (
        <div style={{ position: 'absolute', insetBlockStart: 'calc(100% + 4px)', insetInlineStart: 0, zIndex: 2 }}>
          {type === 'checkbox' ? (
            <Dropdown type="checkbox" aria-label="Countries" search options={options} value={value} onValueChange={setValue} onSaveAsDefault={() => {}} onClose={close} />
          ) : (
            <Dropdown type={type} aria-label="Countries" search options={options} value={value[0] ?? null} onValueChange={(v) => setValue(v ? [v] : [])} onClose={close} />
          )}
        </div>
      )}
    </div>
  );
}

for (const el of document.querySelectorAll<HTMLElement>('[data-dropdown-demo]')) {
  createRoot(el).render(
    <div style={{ display: 'flex', gap: 'var(--space-inline-lg)', flexWrap: 'wrap', minHeight: 460 }}>
      <Demo type="single" /><Demo type="radio" /><Demo type="checkbox" />
    </div>,
  );
}

// Static instances on the page: keep the footer overflow shadow in sync with scrolling.
for (const body of document.querySelectorAll<HTMLElement>('.ds-dropdown__body')) {
  const panel = body.parentElement!;
  const sync = () => panel.toggleAttribute('data-more-below', body.scrollTop + body.clientHeight < body.scrollHeight - 1);
  body.addEventListener('scroll', sync); sync();
}
