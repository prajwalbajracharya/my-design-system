import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import {
  LoadingBubbles,
  LOADING_BUBBLES_COLORS,
  LOADING_BUBBLES_PHASES,
  LOADING_BUBBLES_SIZES,
} from './LoadingBubbles';

const cap = (s: string) => (s === 'ai' ? 'AI' : s[0].toUpperCase() + s.slice(1).replace('-', ' '));

const meta = {
  title: 'Components/Loading Bubbles',
  component: LoadingBubbles,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { size: 'standard', color: 'neutral', label: 'Loading' },
  argTypes: {
    size: { control: 'inline-radio', options: LOADING_BUBBLES_SIZES },
    color: { control: 'select', options: LOADING_BUBBLES_COLORS },
    phase: { control: 'inline-radio', options: [undefined, ...LOADING_BUBBLES_PHASES] },
  },
} satisfies Meta<typeof LoadingBubbles>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Proves the token CSS loaded and the a11y contract: sizes 12/8/4, 9/6/3, 6/4/2; fixed slots; status role. */
export const CssCheck: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-lg)' }}>
      <LoadingBubbles phase={1} data-testid="std" />
      <LoadingBubbles phase={1} size="compact" data-testid="cmp" />
      <LoadingBubbles phase={1} size="ultra-compact" data-testid="ultra" />
      <LoadingBubbles phase={2} decorative data-testid="dec" />
    </div>
  ),
  play: async ({ canvas }) => {
    const sizes = (id: string) =>
      [...canvas.getByTestId(id).querySelectorAll('.ds-loading-bubbles__dot')].map((d) => d.getBoundingClientRect().width);
    await expect(sizes('std')).toEqual([12, 8, 4]);
    await expect(sizes('cmp')).toEqual([9, 6, 3]);
    await expect(sizes('ultra')).toEqual([6, 4, 2]);
    await expect(sizes('dec')).toEqual([4, 12, 8]);
    // Three 12px slots + two 4px gaps = 44px, in every phase.
    await expect(canvas.getByTestId('dec').getBoundingClientRect().width).toBe(44);
    await expect(canvas.getAllByRole('status')[0].textContent).toBe('Loading');
    await expect(canvas.getAllByRole('status')).toHaveLength(3);
    await expect(canvas.getByTestId('dec').getAttribute('aria-hidden')).toBe('true');
  },
};

const cell = (c: string): CSSProperties => ({
  display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'var(--size-800)', paddingInline: 'var(--space-inset-lg)',
  background: c === 'inverse' ? 'var(--color-background-neutral-strong)' : 'var(--color-background-subtle)',
});

/** The component set as in Figma: per size, colours as rows and the three phases as columns (frozen frames). */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-xl)', font: 'var(--text-style-label-md-regular-font)', color: 'var(--color-text-default)' }}>
      {LOADING_BUBBLES_SIZES.map((s) => (
        <div key={s} style={{ display: 'grid', gridTemplateColumns: 'max-content repeat(4, max-content)', rowGap: 'var(--space-stack-2xs)' }}>
          <strong style={{ paddingInline: 'var(--space-inset-lg)' }}>{cap(s)}</strong>
          {LOADING_BUBBLES_PHASES.map((p) => <span key={p} style={{ paddingInline: 'var(--space-inset-lg)' }}>Phase {p}</span>)}
          <span style={{ paddingInline: 'var(--space-inset-lg)' }}>Animated</span>
          {LOADING_BUBBLES_COLORS.map((c) => (
            <Fragment key={c}>
              <span style={{ ...cell(c), justifyContent: 'flex-start', color: c === 'inverse' ? 'var(--color-text-on-strong)' : undefined }}>{cap(c)}</span>
              {LOADING_BUBBLES_PHASES.map((p) => (
                <span key={p} style={cell(c)}><LoadingBubbles size={s} color={c} phase={p} decorative /></span>
              ))}
              <span style={cell(c)}><LoadingBubbles size={s} color={c} decorative /></span>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  ),
};
