import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { CheckboxBox } from '../CheckboxBox/CheckboxBox';
import { RadioDot } from '../RadioDot/RadioDot';
import { ToggleSwitch } from '../ToggleSwitch/ToggleSwitch';

/** INTERNAL base parts (Figma hidden sets). Shown for reference only; not exported from the package. */
const meta = {
  title: 'Internal/Selection control base parts',
  component: CheckboxBox,
  tags: ['!autodocs', 'internal'],
} satisfies Meta<typeof CheckboxBox>;
export default meta;
type Story = StoryObj<typeof meta>;

const STATES = [
  ['Enabled', {}],
  ['Hover', { forceState: 'hover' }],
  ['Pressed', { forceState: 'pressed' }],
  ['Focused', { forceState: 'focused' }],
  ['Disabled', { disabled: true }],
] as const;
const grid = (cols: number): CSSProperties => ({
  display: 'grid', gridTemplateColumns: `max-content repeat(${cols}, max-content)`, alignItems: 'center', justifyItems: 'center',
  columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
});
const Set = ({ cols, cell }: { cols: string[]; cell: (col: number, state: object) => ReactNode }) => (
  <div style={grid(cols.length)}>
    <span />
    {cols.map((c) => <span key={c}>{c}</span>)}
    {STATES.map(([s, sp]) => (
      <Fragment key={s}>
        <span style={{ justifySelf: 'start' }}>{s}</span>
        {cols.map((c, i) => <Fragment key={c}>{cell(i, sp)}</Fragment>)}
      </Fragment>
    ))}
  </div>
);
const name = (l: string) => ({ 'aria-label': l, tabIndex: -1, readOnly: true });

export const CheckboxBoxSet: Story = {
  render: () => (
    <Set cols={['Unselected', 'Selected', 'Indeterminate']} cell={(i, sp) => (
      <CheckboxBox {...name('Checkbox')} checked={i === 1} indeterminate={i === 2} {...sp} />
    )} />
  ),
};
export const RadioDotSet: Story = {
  render: () => (
    <Set cols={['Selected: No', 'Selected: Yes']} cell={(i, sp) => <RadioDot {...name('Radio')} checked={i === 1} {...sp} />} />
  ),
};
export const ToggleSwitchSet: Story = {
  render: () => (
    <Set cols={['Off', 'On']} cell={(i, sp) => <ToggleSwitch {...name('Toggle')} checked={i === 1} {...sp} />} />
  ),
};
