import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Textarea, type TextareaProps } from './Textarea';

const HELPER = 'This is helper text that should not exceed two lines.';
const VALUE = 'This is a text area that can span multiple lines and expand if needed';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Notes', required: true, info: 'Visible to your team only.', helperText: HELPER, placeholder: 'Placeholder', disabled: false, error: false },
  decorators: [(Story) => <div style={{ width: 'calc(var(--size-1100) * 2 + var(--size-800) + var(--size-50))' }}><Story /></div>],
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const ta = canvas.getByRole('textbox', { name: 'Notes' });
    await expect(ta).toBeRequired();
    await expect(ta).toHaveAccessibleDescription(HELPER);
    await userEvent.type(ta, 'Line one{Enter}Line two');
    await expect(ta).toHaveValue('Line one\nLine two');
  },
};

/** Proves the token CSS loaded: 64px minimum height, vertical resize. */
export const CssCheck: Story = {
  play: async ({ canvas }) => {
    const ta = canvas.getByRole('textbox');
    await expect(getComputedStyle(ta).minHeight).toBe('64px');
    await expect(getComputedStyle(ta).resize).toBe('vertical');
  },
};

export const ErrorState: Story = {
  args: { error: 'Add a note before you submit.' },
  play: async ({ canvas }) => {
    const ta = canvas.getByRole('textbox', { name: 'Notes' });
    await expect(ta).toHaveAttribute('aria-invalid', 'true');
    await expect(ta).toHaveAccessibleDescription('Add a note before you submit.');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

type Row = [string, Partial<TextareaProps>];
export const TEXTAREA_ROWS: Row[] = [
  ['Enabled', {}],
  ['Hover', { 'data-force-state': 'hover' }],
  ['Focused', { 'data-force-state': 'focused' }],
  ['Typing', { 'data-force-state': 'focused', defaultValue: VALUE }],
  ['Applied', { defaultValue: VALUE }],
  ['Disabled', { disabled: true }],
  ['Error', { error: true }],
  ['Applied + Error', { error: true, defaultValue: VALUE }],
];
const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'max-content calc(var(--size-1100) * 2 + var(--size-800) + var(--size-50))', alignItems: 'start',
  columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-xl)',
  font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
};

/** The full set as in Figma: states as rows (no Compact property). States are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true }, a11y: { test: 'off' } },
  decorators: [],
  render: () => (
    <div style={grid}>
      {TEXTAREA_ROWS.map(([r, rp]) => (
        <Fragment key={r}>
          <span>{r}</span>
          <Textarea label="Label" required info="More about this field" helperText={HELPER} placeholder="Placeholder" {...rp} />
        </Fragment>
      ))}
    </div>
  ),
};
