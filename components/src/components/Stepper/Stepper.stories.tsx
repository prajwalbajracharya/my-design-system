import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Stepper } from './Stepper';
import { stepsOf } from './examples';

const pad: CSSProperties = { padding: 'var(--space-inset-xl)' };

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { steps: stepsOf(4), currentStep: 1, currentStepProgress: 30 },
  argTypes: {
    currentStep: { control: { type: 'number', min: 0, max: 6 } },
    currentStepProgress: { control: { type: 'range', min: 0, max: 100, step: 5 } },
    statusLabels: { control: false },
    onStepClick: { control: false },
  },
  decorators: [(Story) => <div style={pad}><Story /></div>],
} satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Ordered list inside a labelled nav; the current step has aria-current="step"; status is in hidden text. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Progress' });
    const list = within(nav).getByRole('list');
    await expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    await expect(items).toHaveLength(4);
    await expect(items[1]).toHaveAttribute('aria-current', 'step');
    await expect(items[0]).not.toHaveAttribute('aria-current');
    await expect(items[0]).toHaveTextContent('Program details, completed');
    await expect(items[1]).toHaveTextContent('Program settings, current step');
    await expect(items[2]).toHaveTextContent('Competency settings, not started');
  },
};

/** Proves the token CSS loaded: segment height is the stepper-segment-height token (6px). */
export const CssCheck: Story = {
  play: async ({ canvasElement }) => {
    const seg = canvasElement.querySelector('.ds-progress-track') as HTMLElement;
    await expect(getComputedStyle(seg).height).toBe('6px');
  },
};

export const ThreeSteps: Story = { args: { steps: stepsOf(3) } };
export const FiveSteps: Story = { args: { steps: stepsOf(5) } };
export const SixSteps: Story = { args: { steps: stepsOf(6) } };

/** First step: nothing complete yet. */
export const FirstStep: Story = { args: { steps: stepsOf(5), currentStep: 0 } };

/** currentStep = steps.length: every step complete, no aria-current. */
export const AllComplete: Story = {
  args: { steps: stepsOf(4), currentStep: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem').every((li) => !li.hasAttribute('aria-current'))).toBe(true);
  },
};

/** The Figma set: "# of steps" 3 to 6, current = step 2. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-xl)', font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)' }}>
      {[3, 4, 5, 6].map((n) => (
        <Fragment key={n}>
          <span>{n}</span>
          <Stepper steps={stepsOf(n)} currentStep={1} currentStepProgress={30} aria-label={`${n}-step example`} />
        </Fragment>
      ))}
    </div>
  ),
};

/** onStepClick: completed steps become buttons (to go back and edit). Current and upcoming stay plain. */
export const ClickableCompletedSteps: Story = {
  args: { steps: stepsOf(5), currentStep: 2, currentStepProgress: 60, onStepClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const buttons = canvas.getAllByRole('button');
    await expect(buttons).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: /^Program settings\W+completed$/ }));
    await expect(args.onStepClick).toHaveBeenCalledWith(1);
    await expect(canvas.getAllByRole('listitem')[2]).toHaveAttribute('aria-current', 'step');
  },
};

/** The current segment follows real progress, e.g. required fields filled in on that step. */
export const CurrentStepProgress: Story = {
  args: { steps: stepsOf(4), currentStep: 1, currentStepProgress: 75 },
  play: async ({ canvasElement }) => {
    const fill = canvasElement.querySelectorAll('.ds-progress-track__fill')[1] as HTMLElement;
    await expect(fill.style.width).toBe('75%');
  },
};
