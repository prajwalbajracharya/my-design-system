import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { useState } from 'react';
import { AiTag } from '../components/AiTag/AiTag';
import { Avatar } from '../components/Avatar/Avatar';
import { Badge } from '../components/Badge/Badge';
import { Button } from '../components/Button/Button';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { Link } from '../components/Link/Link';
import { ProgressBar } from '../components/ProgressBar/ProgressBar';
import { RiskIndicator, type RiskLevel } from '../components/RiskIndicator/RiskIndicator';
import { Skeleton } from '../components/Skeleton/Skeleton';
import { StatusIndicator } from '../components/StatusIndicator/StatusIndicator';
import { Tag } from '../components/Tag/Tag';
import { Example } from '../storybook/Example';
import { useFakeRequest } from '../storybook/hooks';

const RISKS: [name: string, risk: RiskLevel, level: string][] = [['Workload', 'high', 'High'], ['Engagement', 'moderate', 'Moderate'], ['Attendance', 'low', 'Low']];
const SUGGESTIONS = ['Mentoring', 'Scheduling'];

function EmployeeSnapshotScreen() {
  const [skills, setSkills] = useState(['First aid', 'Onboarding']);
  const [suggested, setSuggested] = useState<string[] | null>(null);
  const suggest = useFakeRequest();
  const refresh = useFakeRequest();
  const answer = (skill: string, accept: boolean) => {
    if (accept) setSkills((s) => [...s, skill]);
    setSuggested((s) => s!.filter((x) => x !== skill));
  };

  return (
    <Example
      title="Employee Snapshot"
      intro="A detail view. Refresh shows the loading state; Suggest skills asks AI for ideas that a person accepts or dismisses."
      uses={['Avatar', 'Badge', 'Status Indicator', 'Risk Indicator', 'Progress Bar', 'Tag', 'Icon Badge', 'AI Tag', 'Skeleton', 'Link', 'Button']}
    >
      <div className="ex-stack ex-stack--fill" aria-busy={refresh.pending}>
        <section className="ex-card" aria-label="Profile">
          <div className="ex-row ex-row--between">
            {refresh.pending ? (
              <div className="ex-row ex-grow">
                <Skeleton shape="circle" width="var(--size-900)" />
                <div className="ex-grow"><Skeleton shape="text" size="lg" lines={2} /></div>
              </div>
            ) : (
              <div className="ex-row">
                <Avatar name="Dana Ruiz" size="2xl" decorative />
                <div className="ex-stack-xs">
                  <div className="ex-row"><h2 className="type-titling-title-sm">Dana Ruiz</h2><Badge semantic="support" size="compact">New lead</Badge></div>
                  <div className="ex-row type-text-md ex-subtle">Shift lead, North unit<StatusIndicator semantic="success">Active</StatusIndicator></div>
                </div>
              </div>
            )}
            <Button variant="secondary-subtle" loading={refresh.pending} onClick={() => refresh.start()}>Refresh</Button>
          </div>
        </section>
        <div className="ex-columns">
          <section className="ex-card" aria-labelledby="snapshot-risk">
            <h3 id="snapshot-risk" className="type-label-lg-strong">Risk</h3>
            {refresh.pending ? <Skeleton shape="text" lines={3} /> : (
              <ul className="ex-list">
                {RISKS.map(([name, risk, level]) => (
                  <li key={name}><span className="ex-grow type-text-md">{name}</span><span className="type-text-md ex-subtle">{level}</span><RiskIndicator risk={risk} variant="prominent" /></li>
                ))}
              </ul>
            )}
          </section>
          <section className="ex-card" aria-labelledby="snapshot-onboarding">
            <h3 id="snapshot-onboarding" className="type-label-lg-strong">Lead onboarding</h3>
            {refresh.pending ? <Skeleton shape="text" lines={3} /> : (
              <>
                <ProgressBar label="Modules" value={6} max={8} valueText="6 of 8" helperText="Two modules left, due Mar 14" />
                <Link href="#" size="md" onClick={(e) => e.preventDefault()}>View modules</Link>
              </>
            )}
          </section>
        </div>
        <section className="ex-card" aria-labelledby="snapshot-skills">
          <h3 id="snapshot-skills" className="type-label-lg-strong">Skills</h3>
          <div className="ex-row">{skills.map((s) => <Tag key={s} onRemove={() => setSkills(skills.filter((x) => x !== s))}>{s}</Tag>)}</div>
          <div className="ex-row">
            <IconBadge semantic="ai" size="compact" />
            {suggest.pending && <AiTag type="loading">Finding skills</AiTag>}
            {!suggest.pending && !suggested && <Button variant="tertiary-prominent" size="compact" onClick={() => suggest.start(() => setSuggested(SUGGESTIONS.filter((s) => !skills.includes(s))))}>Suggest skills</Button>}
            {!suggest.pending && suggested?.map((s) => <AiTag key={s} type="choice" onAccept={() => answer(s, true)} onDismiss={() => answer(s, false)}>{s}</AiTag>)}
            {!suggest.pending && suggested?.length === 0 && (
              <>
                <span className="type-text-md ex-subtle" role="status">No more suggestions</span>
                <Button variant="tertiary-prominent" size="compact" onClick={() => setSuggested(null)}>Start over</Button>
              </>
            )}
          </div>
        </section>
      </div>
    </Example>
  );
}

const meta = { title: 'Kitchen Sink/Scenarios/Employee Snapshot', component: EmployeeSnapshotScreen } satisfies Meta<typeof EmployeeSnapshotScreen>;
export default meta;

export const EmployeeSnapshot: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Suggest skills' }));
    const accept = await waitFor(() => canvas.getByRole('button', { name: 'Accept Mentoring' }), { timeout: 3000 });
    await userEvent.click(accept);
    await expect(canvas.getByRole('button', { name: 'Remove Mentoring' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Refresh' }));
    await expect(canvas.queryByRole('heading', { name: 'Dana Ruiz' })).toBeNull();
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Dana Ruiz' })).toBeVisible(), { timeout: 3000 });
  },
};
