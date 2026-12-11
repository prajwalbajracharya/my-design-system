import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { useRef, useState } from 'react';
import { Dropdown, type DropdownOption } from './Dropdown';
import { DropdownFooter } from './DropdownFooter';
import { DropdownPanel } from './DropdownPanel';
import { Button } from '../Button/Button';

const opts = (n: number): DropdownOption[] => Array.from({ length: n }, (_, i) => ({ value: `o${i + 1}`, label: `Option ${i + 1}` }));

const meta = {
  title: 'Components/Dropdown',
  component: Dropdown,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { options: opts(6), 'aria-label': 'Options', search: true, autoFocus: false, onClose: fn(), onValueChange: fn() },
} satisfies Meta<typeof Dropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Type=Single: no control, no footer. Commits on click and asks to close. */
export const Single: Story = {
  args: { type: 'single', options: opts(4), defaultValue: 'o2' },
  play: async ({ canvas, args }) => {
    const list = canvas.getByRole('listbox', { name: 'Options' });
    await expect(list).not.toHaveAttribute('aria-multiselectable');
    await expect(canvas.getByRole('option', { name: 'Option 2' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.queryByRole('button', { name: 'Apply' })).toBeNull();
    await userEvent.click(canvas.getByRole('option', { name: 'Option 3' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('o3');
    await expect(args.onClose).toHaveBeenCalledWith('select');
  },
};

/** Type=Radio: radio control, footer; commits on Apply. */
export const Radio: Story = {
  args: { type: 'radio', options: opts(5), defaultValue: 'o2' },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('option', { name: 'Option 4' }));
    await expect(canvas.getByRole('option', { name: 'Option 4' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('option', { name: 'Option 2' })).toHaveAttribute('aria-selected', 'false');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('o4');
    await expect(args.onClose).toHaveBeenCalledWith('apply');
  },
};

/** Type=Checkbox: multi-select, footer with Save as default, Clear and Apply. Keyboard: arrows move, Enter toggles. */
export const Checkbox: Story = {
  args: { type: 'checkbox', defaultValue: ['o2', 'o4'], onSaveAsDefault: fn(), autoFocus: true },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox', { name: 'Options' });
    await waitFor(() => expect(input).toHaveFocus());
    await expect(canvas.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    // active starts on the first selected option
    await expect(input).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Option 2' }).id);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(canvas.getByRole('option', { name: 'Option 3' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Save as default' }));
    await expect(args.onSaveAsDefault).toHaveBeenCalledWith(['o2', 'o4', 'o3']);
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(canvas.queryAllByRole('option', { selected: true })).toHaveLength(0);
    await userEvent.click(canvas.getByRole('option', { name: 'Option 1' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledWith(['o1']);
  },
};

/** Typing filters; no matches shows "No results" and disables the footer buttons. */
export const EmptyState: Story = {
  args: { type: 'checkbox', defaultQuery: 'Michael Fox', onSaveAsDefault: fn() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('No results');
    for (const name of ['Save as default', 'Clear', 'Apply']) await expect(canvas.getByRole('button', { name })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(canvas.getAllByRole('option')).toHaveLength(6);
  },
};

export const Filtering: Story = {
  args: { type: 'single', options: [{ value: 'ca', label: 'Canada' }, { value: 'cl', label: 'Chile' }, { value: 'cn', label: 'China' }, { value: 'de', label: 'Germany' }] },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, 'chi');
    await expect(canvas.getAllByRole('option').map((o) => o.textContent)).toEqual(['Chile', 'China']);
    await expect(input).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Chile' }).id);
  },
};

/** Without search the list itself takes focus: Home/End, type-ahead, Space selects, Escape asks to close. */
export const KeyboardList: Story = {
  args: { type: 'radio', search: false, autoFocus: true, options: [...opts(3), { value: 'x', label: 'Disabled option', disabled: true }, { value: 'z', label: 'Zebra' }] },
  play: async ({ canvas, args }) => {
    const list = canvas.getByRole('listbox');
    await waitFor(() => expect(list).toHaveFocus());
    await userEvent.keyboard('{End}');
    await expect(list).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Zebra' }).id);
    await userEvent.keyboard('{ArrowUp}'); // skips the disabled option
    await expect(list).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Option 3' }).id);
    await userEvent.keyboard('{Home} ');
    await expect(canvas.getByRole('option', { name: 'Option 1' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('z');
    await expect(list).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Zebra' }).id);
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalledWith('escape');
  },
};

/** Min width: 160 without a footer. */
export const MinWidth: Story = {
  args: { type: 'single', options: opts(4) },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('.ds-dropdown') as HTMLElement;
    await expect(panel.getBoundingClientRect().width).toBe(160);
  },
};

/** Long labels truncate with an ellipsis at the 320 max; the full text is in a tooltip on hover. */
export const Truncation: Story = {
  args: { type: 'single', options: [{ value: 'a', label: 'Option 1' }, { value: 'b', label: 'A very long option label that does not fit in the panel' }, { value: 'c', label: 'Option 3' }], defaultValue: 'b' },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('.ds-dropdown') as HTMLElement;
    await expect(panel.getBoundingClientRect().width).toBe(320);
    const label = canvasElement.querySelectorAll('.ds-dd-item__label')[1] as HTMLElement;
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
  },
};

/** Wider trigger: the panel takes the trigger width; Clear and Apply stay on the right. */
export const WiderTrigger: Story = {
  args: { type: 'checkbox', triggerWidth: 380, defaultValue: ['o2', 'o4'], onSaveAsDefault: fn() },
  play: async ({ canvasElement }) => {
    await expect((canvasElement.querySelector('.ds-dropdown') as HTMLElement).getBoundingClientRect().width).toBe(380);
  },
};

/** At max height (400) the list scrolls; search and footer stay pinned; a shadow sits above the footer while more is below. */
export const MaxHeight: Story = {
  args: { type: 'checkbox', options: opts(14), defaultValue: ['o2', 'o4'], onSaveAsDefault: fn() },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('.ds-dropdown') as HTMLElement;
    await expect(panel.getBoundingClientRect().height).toBe(400);
    await waitFor(() => expect(panel).toHaveAttribute('data-more-below'));
    const body = panel.querySelector('.ds-dropdown__body') as HTMLElement;
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(panel).not.toHaveAttribute('data-more-below'));
  },
};

/** Density 0 ("standard"): second line of secondary text; right-aligned meta; optional row dividers. */
export const DensityAndMeta: Story = {
  args: {
    type: 'checkbox', density: 'standard', dividers: true, search: false,
    options: [
      { value: 'open', label: 'Open', description: 'Waiting for a reply', meta: '12' },
      { value: 'pending', label: 'Pending', description: 'Assigned, not started', meta: '4' },
      { value: 'closed', label: 'Closed', description: 'Resolved or cancelled', meta: '128' },
    ],
  },
};

/** Proves the token CSS loaded: 40px rows, 8px corners, selected row in core text. */
export const CssCheck: Story = {
  args: { type: 'single', options: opts(3), defaultValue: 'o1', search: false },
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('.ds-dd-item') as HTMLElement;
    await expect(getComputedStyle(row).height).toBe('40px');
    await expect(getComputedStyle(row).color).toBe('rgb(0, 88, 219)');
    await expect(getComputedStyle(canvasElement.querySelector('.ds-dropdown') as HTMLElement).borderTopLeftRadius).toBe('8px');
  },
};

/** Footer layouts (.dropdown-footer) on their own. */
export const FooterLayouts: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-lg)', justifyItems: 'start' }}>
      <DropdownFooter onSaveAsDefault={() => {}} onClear={() => {}} onApply={() => {}} />
      <DropdownFooter onClear={() => {}} onApply={() => {}} />
      <DropdownFooter onApply={() => {}} />
      <DropdownFooter layout="stacked" onSaveAsDefault={() => {}} onClear={() => {}} onApply={() => {}} />
      <DropdownFooter data-overflow="" onSaveAsDefault={() => {}} onClear={() => {}} onApply={() => {}} />
    </div>
  ),
};

/** DropdownPanel is the bare container: put any content in the list slot (here a simple action menu). */
export const PanelComposition: Story = {
  render: () => (
    <DropdownPanel aria-label="Panel example">
      <p style={{ margin: 0, padding: 'var(--space-inset-lg)', font: 'var(--text-style-text-md-font)' }}>Any content goes in the list slot.</p>
    </DropdownPanel>
  ),
};

/** Example consumer: a trigger owns open state, positioning and focus return. */
export const WithTrigger: Story = {
  args: { type: 'radio' },
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState<string | null>('o2');
    const trigger = useRef<HTMLButtonElement>(null);
    const close = () => { setOpen(false); trigger.current?.focus(); };
    return (
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Button ref={trigger} variant="secondary-subtle" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {value ? `Selected: ${value}` : 'Choose'}
        </Button>
        {open && (
          <div style={{ position: 'absolute', insetBlockStart: 'calc(100% + var(--space-0-25))', insetInlineStart: 0, zIndex: 1 }}>
            <Dropdown aria-label="Options" search options={opts(6)} type="radio" autoFocus value={value} onValueChange={setValue} onClose={close} triggerWidth={trigger.current?.offsetWidth} />
          </div>
        )}
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Selected: o2' }));
    await waitFor(() => expect(canvas.getByRole('combobox')).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Selected: o3' })).toHaveFocus());
  },
};
