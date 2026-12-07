import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { useState, type CSSProperties } from 'react';
import { ActionBar, type ActionBarAction } from './ActionBar';
import { Button } from '../Button/Button';
import { MailIcon } from '../../icons/MailIcon';
import { PlusIcon } from '../../icons/PlusIcon';
import { CheckIcon } from '../../icons/CheckIcon';
import { MoreIcon } from '../../icons/MoreIcon';
import { CloseIcon } from '../../icons/CloseIcon';

const actions = (onClick = fn()): ActionBarAction[] => [
  { id: 'email', label: 'Email', icon: <MailIcon />, onClick },
  { id: 'add', label: 'Add to list', icon: <PlusIcon />, onClick },
  { id: 'approve', label: 'Approve', icon: <CheckIcon />, onClick },
  { id: 'more', label: 'More actions', icon: <MoreIcon />, onClick, opensMenu: true },
];

const pad: CSSProperties = { padding: 'var(--space-inset-xl)' };

const meta = {
  title: 'Components/Action Bar',
  component: ActionBar,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { count: 2, actions: actions(), onClose: fn() },
  argTypes: { actions: { control: false }, countLabel: { control: false } },
  decorators: [(Story) => <div style={pad}><Story /></div>],
} satisfies Meta<typeof ActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Matches the screenshot: "2 selected", Email, Add, Approve, More, divider, Close. */
export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Selection actions' });
    await expect(canvas.getByRole('status')).toHaveTextContent('2 selected');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear selection' }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    await expect(toolbar).toBeInTheDocument();
  },
};

/** One Tab stop; arrow keys, Home and End move between buttons; Escape closes. */
export const Keyboard: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Email' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Add to list' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: 'Clear selection' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Email' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'Clear selection' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** Proves token CSS loaded: the bar uses color-background-surface-inverse (light mode: neutral-tint-900 = slate-900). */
export const CssCheck: Story = {
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('toolbar');
    await expect(getComputedStyle(bar).backgroundColor).toBe('rgb(26, 45, 54)');
    await expect(getComputedStyle(bar).height).toBe('40px');
  },
};

export const WithDisabledAction: Story = {
  args: {
    actions: actions().map((a) => (a.id === 'approve' ? { ...a, disabled: true } : a)),
  },
};

/** The bar hugs its content; give it a width and the actions stay at the end. */
export const FullWidth: Story = {
  args: { style: { width: '100%' } },
};

export const LongCountLocalized: Story = {
  args: {
    count: 1240,
    countLabel: (n) => `${n.toLocaleString('de-DE')} Elemente ausgewählt`,
    closeLabel: 'Auswahl aufheben',
    'aria-label': 'Aktionen für die Auswahl',
  },
};

/** A list with checkboxes: the bar appears while something is selected and Close clears the selection. */
export const InContext: Story = {
  render: () => {
    const rows = ['Invoice 1042', 'Invoice 1043', 'Invoice 1044', 'Invoice 1045'];
    const [sel, setSel] = useState<string[]>(['Invoice 1042', 'Invoice 1044']);
    return (
      <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', maxWidth: 420 }}>
        <div style={{ minHeight: 'var(--size-700)' }}>
          {sel.length > 0 && (
            <ActionBar count={sel.length} actions={actions()} onClose={() => setSel([])} style={{ width: '100%' }} />
          )}
        </div>
        {rows.map((r) => (
          <label key={r} style={{ display: 'flex', gap: 'var(--space-inline-sm)', font: 'var(--text-style-text-md-font)' }}>
            <input
              type="checkbox"
              checked={sel.includes(r)}
              onChange={(e) => setSel((s) => (e.target.checked ? [...s, r] : s.filter((x) => x !== r)))}
            />
            {r}
          </label>
        ))}
      </div>
    );
  },
};

/** Item states on the inverse surface, shown statically (Hover, Pressed and Focused are forced). */
export const ItemStates: Story = {
  render: () => {
    const states: [string, Record<string, unknown>][] = [
      ['Enabled', {}],
      ['Hover', { 'data-force-state': 'hover' }],
      ['Pressed', { 'data-force-state': 'pressed' }],
      ['Focused', { 'data-force-state': 'focused' }],
      ['Disabled', { disabled: true }],
    ];
    return (
      <div className="ds-action-bar" style={{ gap: 'var(--space-inline-lg)' }}>
        {states.map(([name, p]) => (
          <span key={name} style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-inline-xs)' }}>
            <Button className="ds-action-bar__item" variant="tertiary-subtle" size="compact" iconLayout="only" icon={<CloseIcon />} tabIndex={-1} {...p}>
              {name}
            </Button>
            {name}
          </span>
        ))}
      </div>
    );
  },
};
