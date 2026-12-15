import { Fragment } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { RiskIndicator, RISK_LEVELS, RISK_SIZES, RISK_VARIANTS } from './RiskIndicator';

const meta = {
  title: 'Components/Risk Indicator',
  component: RiskIndicator,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { risk: 'high', variant: 'subtle', size: 'md' },
  argTypes: {
    risk: { control: 'inline-radio', options: RISK_LEVELS },
    variant: { control: 'inline-radio', options: RISK_VARIANTS },
    size: { control: 'inline-radio', options: RISK_SIZES },
  },
} satisfies Meta<typeof RiskIndicator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'High risk' })).toBeInTheDocument();
  },
};

/** The full set as in Figma: sizes as column groups, Risk as columns, Type as rows. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-inline-xl)', flexWrap: 'wrap' }}>
      {RISK_SIZES.map((z) => (
        <div key={z} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, max-content)', gap: 'var(--space-stack-sm) var(--space-inline-md)', alignItems: 'center', justifyItems: 'center' }}>
          {RISK_VARIANTS.map((v) => (
            <Fragment key={v}>{RISK_LEVELS.map((r) => <RiskIndicator key={r} risk={r} variant={v} size={z} />)}</Fragment>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sizes = [...canvasElement.querySelectorAll('.ds-risk--high.ds-risk--subtle')].map((e) => e.getBoundingClientRect().width);
    await expect(sizes).toEqual([16, 20, 24, 28, 36]);
  },
};
