import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Fragment, useRef, useState, type CSSProperties } from 'react';
import { Search, type SearchProps } from './Search';

const meta = {
  title: 'Components/Search',
  component: Search,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { compact: false, loading: false, disabled: false, showSubmit: true, onSearch: fn(), onClear: fn() },
  decorators: [(Story) => <div style={{ width: 'calc(var(--size-1100) * 2)' }}><Story /></div>],
} satisfies Meta<typeof Search>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('search')).toBeInTheDocument();
    const input = canvas.getByRole('searchbox', { name: 'Search' });
    const submit = canvas.getByRole('button', { name: 'Submit search' });
    await expect(submit).toBeDisabled();
    await userEvent.type(input, 'Michael Fox');
    await expect(submit).toBeEnabled();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSearch).toHaveBeenCalledWith('Michael Fox');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
    await expect(args.onClear).toHaveBeenCalled();
    await expect(canvas.queryByRole('button', { name: 'Clear search' })).toBeNull();
  },
};

/** Proves the token CSS loaded: compact is 32px, focus border is core-500. */
export const CssCheck: Story = {
  args: { compact: true },
  play: async ({ canvasElement, canvas }) => {
    const box = canvasElement.querySelector('.ds-search') as HTMLElement;
    await expect(getComputedStyle(box).height).toBe('32px');
    canvas.getByRole('searchbox').focus();
    await waitFor(() => expect(getComputedStyle(box).borderTopColor).toBe('rgb(0, 88, 219)'));
  },
};

/** Escape clears a value without leaving the field. */
export const EscapeClears: Story = {
  args: { defaultValue: 'Michael Fox' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('searchbox');
    await userEvent.click(input);
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('');
  },
};

/** Loading: aria-busy on the search region, "Searching" in a status, arrow inactive, Enter does nothing. */
export const Loading: Story = {
  args: { loading: true, defaultValue: 'Michael Fox' },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('search')).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('Searching');
    await expect(canvas.getByRole('button', { name: 'Submit search' })).toBeDisabled();
    await userEvent.type(canvas.getByRole('searchbox'), '{Enter}');
    await expect(args.onSearch).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox')).toBeDisabled();
  },
};

/** Controlled value; clearing goes through onChange. */
export const Controlled: Story = {
  render: function ControlledStory(args) {
    const [q, setQ] = useState('Michael Fox');
    return <><Search {...args} value={q} onChange={(e) => setQ(e.target.value)} /><p className="type-text-sm">Value: “{q}”</p></>;
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(canvas.getByText('Value: “”')).toBeInTheDocument();
  },
};

/**
 * Inside a combobox (e.g. Dropdown search): no submit arrow, and ARIA props, ref and onKeyDown reach the native input.
 * Arrow keys stay with the caller; Escape still clears first.
 */
export const AsComboboxInput: Story = {
  args: { compact: true, showSubmit: false, 'aria-label': 'Filter options' },
  render: function ComboStory(args) {
    const ref = useRef<HTMLInputElement>(null);
    const [active, setActive] = useState(0);
    return (
      <div>
        <Search
          {...args}
          ref={ref}
          role="combobox"
          aria-expanded="true"
          aria-controls="sb-options"
          aria-autocomplete="list"
          aria-activedescendant={`sb-opt-${active}`}
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, 2)); } }}
        />
        <ul id="sb-options" role="listbox" aria-label="Options" className="type-text-md">
          {['Apple', 'Banana', 'Cherry'].map((o, i) => <li key={o} id={`sb-opt-${i}`} role="option" aria-selected={i === active}>{o}</li>)}
        </ul>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Filter options' });
    await expect(canvas.queryByRole('button', { name: 'Submit search' })).toBeNull();
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveAttribute('aria-activedescendant', 'sb-opt-1');
    await expect(input).toHaveAttribute('aria-controls', 'sb-options');
  },
};

type Row = [string, Partial<SearchProps>];
const ROWS: Row[] = [
  ['Enabled', {}],
  ['Hover', { 'data-force-state': 'hover' }],
  ['Focused', { 'data-force-state': 'focused' }],
  ['Typing', { 'data-force-state': 'focused', defaultValue: 'Michael Fox' }],
  ['Loading + Focused', { 'data-force-state': 'focused', defaultValue: 'Michael Fox', loading: true }],
  ['Loading + Not Focused', { defaultValue: 'Michael Fox', loading: true }],
  ['Applied', { defaultValue: 'Michael Fox' }],
  ['Disabled', { disabled: true }],
];
const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'max-content repeat(2, calc(var(--size-1100) * 2 - var(--size-100)))', alignItems: 'center',
  columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-xl)',
  font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
};

/** The full set as in Figma: states as rows, Compact True / False as columns. States are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true }, a11y: { test: 'off' } },
  decorators: [],
  render: () => (
    <div style={grid}>
      <span />
      <span>Compact: True</span>
      <span>Compact: False</span>
      {ROWS.map(([r, rp], i) => (
        <Fragment key={r}>
          <span>{r}</span>
          <Search compact aria-label={`Search, compact, ${r}`} {...rp} key={`c${i}`} />
          <Search aria-label={`Search, ${r}`} {...rp} key={`n${i}`} />
        </Fragment>
      ))}
    </div>
  ),
};
