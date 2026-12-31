import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useState } from 'react';
import { ActionBar } from '../components/ActionBar/ActionBar';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { Tag } from '../components/Tag/Tag';
import { CheckIcon } from '../icons/CheckIcon';
import { CloseCircleIcon } from '../icons/CloseCircleIcon';
import { Example } from '../storybook/Example';
import { useSelection } from '../storybook/hooks';

const FILES = ['Onboarding checklist', 'Safety handbook', 'Travel policy', 'Holiday calendar'];

function BulkActionsExample() {
  const [approved, setApproved] = useState<string[]>([]);
  const sel = useSelection(FILES);
  const approve = (on: boolean) => {
    setApproved((a) => (on ? [...new Set([...a, ...sel.selected])] : a.filter((f) => !sel.selected.includes(f))));
    sel.clear();
  };
  return (
    <Example
      title="Bulk Actions"
      intro="Select rows, then act on all of them at once. The Action Bar appears with the first selection and takes the place of the select-all row, so the list never jumps."
      uses={['Checkbox', 'Action Bar', 'Tag']}
    >
      <section className="ex-card" aria-label="Documents">
        <div>
          <div className="ex-row ex-toolbar">
            {sel.selected.length > 0 ? (
              <ActionBar
                className="ex-grow"
                count={sel.selected.length}
                onClose={sel.clear}
                actions={[
                  { id: 'approve', label: 'Approve', icon: <CheckIcon />, onClick: () => approve(true) },
                  { id: 'revoke', label: 'Remove approval', icon: <CloseCircleIcon />, onClick: () => approve(false) },
                ]}
              />
            ) : (
              <span className="ex-select-all"><Checkbox label="Select all" {...sel.checkbox(FILES)} /></span>
            )}
          </div>
          <ul className="ex-list">
            {FILES.map((f) => (
              <li key={f} data-selected={sel.selected.includes(f)}>
                <span className="ex-grow"><Checkbox label={f} {...sel.checkbox([f])} /></span>
                {approved.includes(f) && <Tag>Approved</Tag>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Example>
  );
}

const meta = { title: 'Patterns/Bulk Actions', component: BulkActionsExample } satisfies Meta<typeof BulkActionsExample>;
export default meta;

export const BulkActions: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Travel policy' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('1 selected');
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));
    await expect(canvas.getByText('Approved')).toBeVisible();
    await expect(canvas.queryByRole('toolbar')).toBeNull();
  },
};
