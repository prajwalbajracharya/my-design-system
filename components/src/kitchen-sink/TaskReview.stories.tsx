import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useState } from 'react';
import { ActionBar } from '../components/ActionBar/ActionBar';
import { Avatar } from '../components/Avatar/Avatar';
import { AvatarGroup } from '../components/AvatarGroup/AvatarGroup';
import { Button } from '../components/Button/Button';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { Counter } from '../components/Counter/Counter';
import { PriorityIndicator, type PriorityLevel } from '../components/PriorityIndicator/PriorityIndicator';
import { Search } from '../components/Search/Search';
import { StatusIndicator, type StatusSemantic } from '../components/StatusIndicator/StatusIndicator';
import { Stepper } from '../components/Stepper/Stepper';
import { Toast, ToastRegion } from '../components/Toast/Toast';
import { CheckIcon } from '../icons/CheckIcon';
import { WarningIcon } from '../icons/WarningIcon';
import { Example } from '../storybook/Example';
import { useSelection } from '../storybook/hooks';

type Status = 'waiting' | 'approved' | 'flagged';
const STATUS: Record<Status, [label: string, semantic: StatusSemantic]> = {
  waiting: ['Waiting', 'neutral'], approved: ['Approved', 'success'], flagged: ['Flagged', 'warning'],
};
interface Task { id: string; name: string; owner: string; due: string; priority: PriorityLevel; status: Status }
const TASKS: Task[] = [
  { id: 't1', name: 'Confirm training records', owner: 'Ana Bell', due: 'Mar 3', priority: 'high', status: 'approved' },
  { id: 't2', name: 'Update emergency contacts', owner: 'Ben Okafor', due: 'Mar 4', priority: 'medium', status: 'waiting' },
  { id: 't3', name: 'Review overtime requests', owner: 'Chen Li', due: 'Mar 4', priority: 'high', status: 'waiting' },
  { id: 't4', name: 'Close out equipment audit', owner: 'Dana Ruiz', due: 'Mar 7', priority: 'low', status: 'flagged' },
  { id: 't5', name: 'Check shift handover notes', owner: 'Eli Stone', due: 'Mar 9', priority: 'medium', status: 'waiting' },
];
const STEPS = [{ label: 'Review tasks' }, { label: 'Resolve flags' }, { label: 'Sign off' }];

function TaskReviewScreen() {
  const [tasks, setTasks] = useState(TASKS);
  const [query, setQuery] = useState('');
  const [signedOff, setSignedOff] = useState(false);
  const [undo, setUndo] = useState<{ message: string; tasks: Task[] } | null>(null);

  const count = (s: Status) => tasks.filter((t) => t.status === s).length;
  const waiting = count('waiting');
  const flagged = count('flagged');
  const step = signedOff ? 3 : waiting ? 0 : flagged ? 1 : 2;

  const visible = tasks.filter((t) => `${t.name} ${t.owner}`.toLowerCase().includes(query.trim().toLowerCase()));
  const ids = visible.map((t) => t.id);
  const sel = useSelection(ids);

  const mark = (status: Status) => {
    const n = sel.selected.length;
    setUndo({ message: `${n} ${n === 1 ? 'task' : 'tasks'} ${STATUS[status][0].toLowerCase()}.`, tasks });
    setTasks(tasks.map((t) => (sel.selected.includes(t.id) ? { ...t, status } : t)));
    setSignedOff(false);
    sel.clear();
  };

  return (
    <Example
      title="Task Review"
      intro="A reviewer works through a list. Select rows to bring up the Action Bar; the stepper follows the state of the tasks."
      uses={['Stepper', 'Search', 'Checkbox', 'Action Bar', 'Status Indicator', 'Priority Indicator', 'Avatar', 'Avatar Group', 'Counter', 'Toast', 'Button']}
    >
      <Stepper steps={STEPS} currentStep={step} currentStepProgress={step === 0 ? ((tasks.length - waiting) / tasks.length) * 100 : 0} aria-label="Review progress" />
      <section className="ex-card" aria-labelledby="task-review-list">
        <div className="ex-row ex-row--between">
          <div className="ex-row">
            <h2 id="task-review-list" className="type-titling-title-sm">March tasks</h2>
            <Counter count={waiting} semantic={waiting ? 'core' : 'success'} label={(n) => `${n} waiting for review`} />
          </div>
          <AvatarGroup people={tasks.map((t) => ({ name: t.owner }))} size="sm" />
        </div>
        <Search aria-label="Search tasks" placeholder="Search by task or owner" showSubmit={false} value={query} onChange={(e) => setQuery(e.target.value)} />
        <div>
          <div className="ex-row ex-toolbar">
            {sel.selected.length > 0 ? (
              <ActionBar
                className="ex-grow"
                count={sel.selected.length}
                onClose={sel.clear}
                actions={[
                  { id: 'approve', label: 'Approve', icon: <CheckIcon />, onClick: () => mark('approved') },
                  { id: 'flag', label: 'Flag', icon: <WarningIcon />, onClick: () => mark('flagged') },
                ]}
              />
            ) : (
              <span className="ex-select-all"><Checkbox label="Select all" {...sel.checkbox(ids)} /></span>
            )}
          </div>
          <ul className="ex-list">
            {visible.map((t) => (
              <li key={t.id} data-selected={sel.selected.includes(t.id)}>
                <span className="ex-grow"><Checkbox label={t.name} description={`Due ${t.due}`} {...sel.checkbox([t.id])} /></span>
                <PriorityIndicator priority={t.priority} />
                <StatusIndicator semantic={STATUS[t.status][1]}>{STATUS[t.status][0]}</StatusIndicator>
                <Avatar name={t.owner} size="sm" />
              </li>
            ))}
          </ul>
          {!visible.length && <p className="type-text-md ex-subtle" role="status">No tasks match “{query}”.</p>}
        </div>
        <div className="ex-row ex-row--end">
          <Button disabled={step !== 2} onClick={() => { setSignedOff(true); setUndo(null); }}>{signedOff ? 'Signed off' : 'Sign off'}</Button>
        </div>
      </section>
      <ToastRegion>
        {undo && (
          <Toast
            semantic="success"
            onClose={() => setUndo(null)}
            action={<Button variant="secondary-subtle" size="compact" onClick={() => { setTasks(undo.tasks); setUndo(null); }}>Undo</Button>}
          >
            {undo.message}
          </Toast>
        )}
      </ToastRegion>
    </Example>
  );
}

const meta = { title: 'Kitchen Sink/Scenarios/Task Review', component: TaskReviewScreen } satisfies Meta<typeof TaskReviewScreen>;
export default meta;

export const TaskReview: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search tasks' }), 'overtime');
    await expect(canvas.getAllByRole('listitem').filter((li) => li.querySelector('input[type=checkbox]'))).toHaveLength(1);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Review overtime requests' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));
    await expect(canvas.getByText('1 task approved.')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Sign off' }));
    await expect(canvas.getByRole('button', { name: 'Signed off' })).toBeDisabled();
  },
};
