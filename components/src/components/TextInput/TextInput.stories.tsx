import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { TextInput, type TextInputProps } from './TextInput';
import { MailIcon } from '../../icons/MailIcon';

const HELPER = 'This is helper text that should not exceed two lines.';
const VALUE = 'name@example.com';

const meta = {
  title: 'Components/Text Input',
  component: TextInput,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: {
    label: 'Email', required: true, info: 'We only use this to send receipts.', helperText: HELPER,
    placeholder: VALUE, compact: false, disabled: false, error: false, leadingIcon: <MailIcon />, type: 'email',
  },
  decorators: [(Story) => <div style={{ width: 'calc(var(--size-1100) * 2)' }}><Story /></div>],
} satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The label names the input, the helper text describes it, required is native. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleDescription(HELPER);
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(canvas.getByRole('button', { name: 'More information' })).toHaveAccessibleDescription('We only use this to send receipts.');
    await userEvent.type(input, 'ana@example.com');
    await expect(input).toHaveValue('ana@example.com');
  },
};

/** Proves the token CSS loaded: 40px box, 1px border, compact 32px. */
export const CssCheck: Story = {
  args: { compact: true },
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.ds-field-box') as HTMLElement;
    await expect(getComputedStyle(box).height).toBe('32px');
    await expect(getComputedStyle(box).borderTopWidth).toBe('1px');
  },
};

/** Error with a message: replaces the helper text, sets aria-invalid. */
export const ErrorState: Story = {
  args: { error: 'Enter an email address like name@example.com.', defaultValue: 'ana@' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Enter an email address like name@example.com.');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Email' })).toBeDisabled();
  },
};

/** Clicking the icon or padding puts the caret in the input. */
export const ClickIconFocuses: Story = {
  play: async ({ canvasElement, canvas }) => {
    await userEvent.click(canvasElement.querySelector('.ds-field-box__icon') as HTMLElement);
    await expect(canvas.getByRole('textbox')).toHaveFocus();
  },
};

type Row = [string, Partial<TextInputProps>];
export const TEXT_INPUT_ROWS: Row[] = [
  ['Enabled', {}],
  ['Hovered', { 'data-force-state': 'hover' }],
  ['Focused', { 'data-force-state': 'focused' }],
  ['Typing', { 'data-force-state': 'focused', defaultValue: VALUE }],
  ['Applied', { defaultValue: VALUE }],
  ['Disabled', { disabled: true }],
  ['Error', { error: true }],
  ['Applied + Error', { error: true, defaultValue: VALUE }],
];
const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'max-content repeat(2, calc(var(--size-1100) * 2 - var(--size-100)))', alignItems: 'start',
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
      {TEXT_INPUT_ROWS.map(([r, rp]) => (
        <Fragment key={r}>
          <span>{r}</span>
          {[true, false].map((c) => (
            <TextInput key={String(c)} compact={c} label="Label" required info="More about this field" helperText={HELPER}
              placeholder={VALUE} leadingIcon={<MailIcon />} {...rp} />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};
