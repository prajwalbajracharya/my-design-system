import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { AiTag } from './AiTag';

const meta = {
  title: 'Components/AI Tag',
  component: AiTag,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { children: 'Label', type: 'suggested' },
  argTypes: {
    type: { control: 'inline-radio', options: ['suggested', 'choice', 'loading'] },
    icon: { control: false },
  },
} satisfies Meta<typeof AiTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Suggested: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.ds-ai-tag__sparkle svg').length).toBe(1);
    await expect(canvasElement.querySelector('.ds-ai-tag')!.getBoundingClientRect().height).toBe(24);
  },
};

/** Only the check and cross buttons react to hover, press and focus; the tag itself never does. */
export const Choice: Story = {
  args: { type: 'choice', onAccept: fn(), onDismiss: fn() },
  play: async ({ canvas, args, canvasElement }) => {
    const tag = canvasElement.querySelector('.ds-ai-tag') as HTMLElement;
    const before = getComputedStyle(tag).backgroundImage;
    await userEvent.hover(tag);
    await expect(getComputedStyle(tag).backgroundImage).toBe(before);
    await expect(getComputedStyle(tag).outlineStyle).toBe('none');
    await userEvent.click(canvas.getByRole('button', { name: 'Accept Label' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss Label' }));
    await expect(args.onAccept).toHaveBeenCalledTimes(1);
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
};

export const Loading: Story = {
  args: { type: 'loading' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Generating suggestion');
  },
};

/** Figma types as columns. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-layout-gutter)', alignItems: 'center' }}>
      {(['suggested', 'choice', 'loading'] as const).map((t) => (
        <div key={t} style={{ display: 'grid', gap: 'var(--space-stack-xs)', justifyItems: 'center', font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)' }}>
          <span>{t[0].toUpperCase() + t.slice(1)}</span>
          <AiTag type={t} onAccept={() => {}} onDismiss={() => {}}>Label</AiTag>
        </div>
      ))}
    </div>
  ),
};
