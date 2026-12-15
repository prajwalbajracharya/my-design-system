import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Counter, COUNTER_SEMANTICS, COUNTER_VARIANTS } from './Counter';

const meta = {
  title: 'Components/Counter',
  component: Counter,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { count: 2, variant: 'subtle', semantic: 'neutral' },
  argTypes: {
    variant: { control: 'inline-radio', options: COUNTER_VARIANTS },
    semantic: { control: 'inline-radio', options: COUNTER_SEMANTICS },
  },
} satisfies Meta<typeof Counter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: '2 items' })).toBeInTheDocument();
  },
};

/** The full set as in Figma: Type as rows, Semantic as columns. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, max-content)', gap: 'var(--space-stack-md) var(--space-inline-xl)' }}>
      {COUNTER_VARIANTS.flatMap((v) => COUNTER_SEMANTICS.map((s) => <Counter key={v + s} count={2} variant={v} semantic={s} />))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('.ds-counter')!;
    await expect(el.getBoundingClientRect().height).toBe(20);
  },
};

/** Big numbers cap at `max` ("99+"); the screen-reader label keeps the real count. */
export const LargeCounts: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-inline-md)' }}>
      <Counter count={9} semantic="core" variant="prominent" />
      <Counter count={42} semantic="core" variant="prominent" />
      <Counter count={250} semantic="core" variant="prominent" label={(n) => `${n} open tasks`} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('99+')).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: '250 open tasks' })).toBeInTheDocument();
  },
};
