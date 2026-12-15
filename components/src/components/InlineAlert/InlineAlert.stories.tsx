import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, fn } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { InlineAlert } from './InlineAlert';
import { Button } from '../Button/Button';
import { FEEDBACK_FIGMA_NAME, FEEDBACK_LABEL, FEEDBACK_SEMANTICS } from '../../internal/FeedbackTone/feedbackTone';

const undo = (onClick?: () => void) => (
  <Button variant="secondary-subtle" size="compact" onClick={onClick}>Undo</Button>
);

const meta = {
  title: 'Components/Inline Alert',
  component: InlineAlert,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    semantic: 'core',
    title: 'Semantic Messaging.',
    children: 'This text provides additional context.',
    hasIcon: true,
    stacked: false,
    action: undo(),
  },
  argTypes: {
    semantic: { control: 'select', options: FEEDBACK_SEMANTICS },
    stacked: { control: 'inline-radio', options: [false, true, 'auto'] },
    action: { control: false },
    icon: { control: false },
  },
} satisfies Meta<typeof InlineAlert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => <div style={{ maxWidth: '62ch' }}><InlineAlert {...args} /></div>,
};

/** Proves the token CSS loaded: one-line Stacked Off is 48px; two-line Stacked On at 320px is 100px. */
export const CssCheck: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-md)' }}>
      <div style={{ width: 'calc(var(--size-1100) * 4)' }}><InlineAlert {...args} data-testid="off" /></div>
      <div style={{ width: 'calc(var(--size-800) * 6 + var(--size-550))' }}><InlineAlert {...args} stacked data-testid="on" /></div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('off').getBoundingClientRect().height).toBe(48);
    await expect(canvas.getByTestId('on').getBoundingClientRect().height).toBe(100);
  },
};

/** Danger is announced assertively (role="alert"); the rest politely (role="status"). The action works. */
export const Roles: Story = {
  args: { semantic: 'danger', action: undefined },
  render: (args) => {
    const onUndo = fn();
    return (
      <div style={{ display: 'grid', gap: 'var(--space-stack-md)', maxWidth: '62ch' }}>
        <InlineAlert {...args} data-testid="err" />
        <InlineAlert {...args} semantic="success" action={undo(onUndo)} data-testid="ok" />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('err')).toHaveAttribute('role', 'alert');
    await expect(canvas.getByTestId('ok')).toHaveAttribute('role', 'status');
    await expect(canvas.getByTestId('ok').querySelector('svg')?.closest('[aria-hidden]')).not.toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
  },
};

/** stacked="auto": the same alert stacks by itself when its own width drops under 400px. */
export const AutoStacked: Story = {
  args: { stacked: 'auto' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-md)' }}>
      <div style={{ width: 'calc(var(--size-1100) * 4)' }}><InlineAlert {...args} data-testid="wide" /></div>
      <div style={{ width: 'calc(var(--size-800) * 6 + var(--size-550))' }}><InlineAlert {...args} data-testid="narrow" /></div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('wide').getBoundingClientRect().height).toBe(48);
    await expect(canvas.getByTestId('narrow').getBoundingClientRect().height).toBe(100);
  },
};

export const WithoutAction: Story = { args: { action: undefined, semantic: 'success' } };
export const WithoutIcon: Story = { args: { hasIcon: false, semantic: 'pending' } };

const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'max-content max-content calc(var(--size-800) * 6 + var(--size-550))',
  alignItems: 'start',
  columnGap: 'var(--space-layout-gutter)',
  rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)',
  color: 'var(--color-text-subtle)',
};

/** The full component set as in Figma: semantics as rows, Stacked Off / On as columns. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      <span>Stacked: Off (default)</span>
      <span>Stacked: On (containers under 400px)</span>
      {FEEDBACK_SEMANTICS.map((s) => (
        <Fragment key={s}>
          <span style={{ color: 'var(--color-text-default)' }}>{FEEDBACK_LABEL[s]} ({FEEDBACK_FIGMA_NAME[s]})</span>
          <InlineAlert semantic={s} title="Semantic Messaging." action={undo()}>This text provides additional context.</InlineAlert>
          <InlineAlert semantic={s} title="Semantic Messaging." action={undo()} stacked>This text provides additional context.</InlineAlert>
        </Fragment>
      ))}
    </div>
  ),
};
