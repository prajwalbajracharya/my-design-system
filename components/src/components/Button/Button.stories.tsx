import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Button, type ButtonSize, type ButtonVariant, type IconLayout } from './Button';
import { StarIcon } from '../../icons/StarIcon';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    children: 'Label',
    variant: 'primary',
    size: 'standard',
    iconLayout: 'none',
    destructive: false,
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary-prominent', 'secondary-subtle', 'tertiary-prominent', 'tertiary-subtle'],
    },
    size: { control: 'inline-radio', options: ['standard', 'compact', 'ultra-compact'] },
    iconLayout: { control: 'inline-radio', options: ['none', 'start', 'end', 'only'] },
    icon: { table: { disable: true } },
  },
  render: (args) => (
    <Button {...args} icon={args.iconLayout && args.iconLayout !== 'none' ? <StarIcon /> : undefined} />
  ),
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Label' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** Proves the token CSS loaded: Primary uses color-background-core-strong (core-500) and Regular label weight. */
export const CssCheck: Story = {
  args: { children: 'Submit' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Submit' });
    await expect(getComputedStyle(button).backgroundColor).toBe('rgb(0, 88, 219)');
    await expect(getComputedStyle(button.firstElementChild as Element).fontWeight).toBe('400');
  },
};

const VARIANTS: [ButtonVariant, string][] = [
  ['primary', 'Primary'],
  ['secondary-prominent', 'Secondary Prominent'],
  ['secondary-subtle', 'Secondary Subtle'],
  ['tertiary-prominent', 'Tertiary Prominent'],
  ['tertiary-subtle', 'Tertiary Subtle'],
];
const SIZES: [ButtonSize, string][] = [
  ['standard', 'Standard'],
  ['compact', 'Compact'],
  ['ultra-compact', 'Ultra Compact'],
];
/** The destructive set has three types; Prominent and Subtle collapse, so one of each is enough. */
const DESTRUCTIVE_VARIANTS: [ButtonVariant, string][] = [
  ['primary', 'Primary'],
  ['secondary-prominent', 'Secondary'],
  ['tertiary-prominent', 'Tertiary'],
];
const STATES = ['Enabled', 'Hover', 'Pressed', 'Focused', 'Disabled', 'Loading'] as const;
type State = (typeof STATES)[number];

function stateProps(state: State) {
  switch (state) {
    case 'Hover':
      return { 'data-force-state': 'hover' };
    case 'Pressed':
      return { 'data-force-state': 'pressed' };
    case 'Focused':
      return { 'data-force-state': 'focused' };
    case 'Disabled':
      return { disabled: true };
    case 'Loading':
      return { loading: true };
    default:
      return {};
  }
}

const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: `max-content repeat(${STATES.length}, max-content)`,
  alignItems: 'center',
  columnGap: 'var(--space-layout-gutter)',
  rowGap: 'var(--space-stack-md)',
  font: 'var(--text-style-label-sm-font)',
  color: 'var(--color-text-subtle)',
};

/** The full component set: states as columns, type × size as rows. Hover, Pressed and Focused are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  args: { iconLayout: 'none' },
  render: (args) => {
    const variants = args.destructive ? DESTRUCTIVE_VARIANTS : VARIANTS;
    return (
    <div style={grid}>
      <span />
      {STATES.map((s) => (
        <span key={s}>{s}</span>
      ))}
      {variants.map(([v, vLabel]) =>
        SIZES.map(([sz, szLabel]) => (
          <Fragment key={`${v}-${sz}`}>
            <span key={`${v}-${sz}-l`} style={{ color: 'var(--color-text-default)' }}>
              {sz === 'standard' ? <strong>{vLabel}</strong> : null}
              {sz === 'standard' ? <br /> : null}
              {szLabel}
            </span>
            {STATES.map((st) => (
              <span key={`${v}-${sz}-${st}`}>
                <Button
                  variant={v}
                  destructive={args.destructive}
                  size={sz}
                  iconLayout={args.iconLayout}
                  icon={args.iconLayout !== 'none' ? <StarIcon /> : undefined}
                  {...stateProps(st)}
                >
                  Label
                </Button>
              </span>
            ))}
          </Fragment>
        )),
      )}
    </div>
    );
  },
};

export const ComponentSetIconStart: Story = { ...ComponentSet, name: 'Component set · Icon start', args: { iconLayout: 'start' } };
export const ComponentSetIconEnd: Story = { ...ComponentSet, name: 'Component set · Icon end', args: { iconLayout: 'end' } };
export const ComponentSetIconOnly: Story = { ...ComponentSet, name: 'Component set · Icon only', args: { iconLayout: 'only' } };

/** Destructive set: Primary, Secondary, Tertiary × 3 sizes × 6 states, in the danger colour role. */
export const DestructiveComponentSet: Story = {
  ...ComponentSet,
  name: 'Destructive · Component set',
  args: { iconLayout: 'none', destructive: true },
};
export const DestructiveComponentSetIconStart: Story = {
  ...ComponentSet,
  name: 'Destructive · Component set · Icon start',
  args: { iconLayout: 'start', destructive: true },
};

/** Proves Destructive Primary uses color-background-danger-strong and Secondary uses the danger text colour. */
export const DestructiveCssCheck: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-inline-md)' }}>
      <Button destructive>Delete</Button>
      <Button destructive variant="secondary-prominent">Remove</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const primary = canvas.getByRole('button', { name: 'Delete' });
    const secondary = canvas.getByRole('button', { name: 'Remove' });
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--color-background-danger-strong)';
    probe.style.color = 'var(--color-text-danger)';
    primary.parentElement!.appendChild(probe);
    const expected = getComputedStyle(probe);
    await expect(getComputedStyle(primary).backgroundColor).toBe(expected.backgroundColor);
    await expect(getComputedStyle(secondary.firstElementChild as Element).color).toBe(expected.color);
    probe.remove();
  },
};

const row: CSSProperties = { display: 'flex', gap: 'var(--space-inline-md)', alignItems: 'center', flexWrap: 'wrap' };

export const IconLayouts: Story = {
  render: (args) => (
    <div style={row}>
      {(['none', 'start', 'end', 'only'] as IconLayout[]).map((l) => (
        <Button key={l} {...args} iconLayout={l} icon={l !== 'none' ? <StarIcon /> : undefined}>
          {l === 'only' ? 'Favourite' : 'Label'}
        </Button>
      ))}
    </div>
  ),
};

export const Loading: Story = {
  args: { loading: true, onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Label' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Label' })).toBeDisabled();
  },
};
/** Icon only: the label is hidden visually but stays the accessible name. */
export const IconOnlyAccessibleName: Story = {
  args: { children: 'Favourite', iconLayout: 'only' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Favourite' })).toBeInTheDocument();
  },
};

/** A typical action group: one primary, then lower emphasis. */
export const ActionGroup: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      <Button variant="tertiary-subtle">Cancel</Button>
      <Button variant="secondary-subtle">Save draft</Button>
      <Button variant="primary">Publish</Button>
    </div>
  ),
};

/** A confirm-delete dialog footer: Cancel stays neutral, the destructive action is Destructive Primary. */
export const DestructiveActionGroup: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      <Button variant="tertiary-subtle">Cancel</Button>
      <Button destructive>Delete project</Button>
    </div>
  ),
};
