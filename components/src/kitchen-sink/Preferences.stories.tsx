import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/Button/Button';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { InlineAlert } from '../components/InlineAlert/InlineAlert';
import { InputChip } from '../components/InputChip/InputChip';
import { Radio } from '../components/Radio/Radio';
import { TextInput } from '../components/TextInput/TextInput';
import { TimePicker } from '../components/TimePicker/TimePicker';
import { Toast, ToastRegion } from '../components/Toast/Toast';
import { Toggle } from '../components/Toggle/Toggle';
import { Example } from '../storybook/Example';
import { useFakeRequest } from '../storybook/hooks';

const TOPICS = ['Schedule changes', 'New tasks', 'Announcements'];
const FREQUENCIES = [['instant', 'Right away'], ['daily', 'Once a day'], ['weekly', 'Once a week']];
const SAVED = {
  email: true, push: false, frequency: 'daily', time: '08:30' as string | null,
  topics: ['Schedule changes', 'New tasks'], keywords: ['Safety', 'Training', 'Payroll'],
};

function PreferencesScreen() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(SAVED);
  const [keyword, setKeyword] = useState('');
  const [toast, setToast] = useState(false);
  const save = useFakeRequest();
  const input = useRef<HTMLInputElement>(null);
  // Unique per panel: the Light + Dark view renders this twice, and a shared name would merge the two radio groups.
  const frequencyName = useId();

  const change = (patch: Partial<typeof SAVED>) => setDraft((d) => ({ ...d, ...patch }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const off = !draft.email && !draft.push;
  // Keep the option order, so checking and unchecking a topic isn't seen as a change.
  const setTopics = (list: string[]) => change({ topics: TOPICS.filter((t) => list.includes(t)) });
  const addKeyword = (e: FormEvent) => {
    e.preventDefault();
    const k = keyword.trim();
    if (k && !draft.keywords.includes(k)) change({ keywords: [...draft.keywords, k] });
    setKeyword('');
  };

  return (
    <Example
      title="Preferences"
      intro="A settings panel. Turn both channels off to see the alert and the disabled choices; any change enables Save."
      uses={['Toggle', 'Radio', 'Checkbox', 'Time Picker', 'Input Chip', 'Text Input', 'Inline Alert', 'Button', 'Toast']}
    >
      <section className="ex-card" aria-labelledby="preferences-title">
        <h2 id="preferences-title" className="type-titling-title-sm">Notification settings</h2>
        {off && <InlineAlert semantic="pending" title="Notifications are off." stacked="auto">You will not hear about schedule changes.</InlineAlert>}
        <div className="ex-columns">
          <fieldset className="ex-fieldset">
            <legend className="type-label-lg-strong">Channels</legend>
            <Toggle label="Email" description="Sent to your work address" checked={draft.email} onChange={(e) => change({ email: e.target.checked })} />
            <Toggle label="Push" description="On devices where you are signed in" checked={draft.push} onChange={(e) => change({ push: e.target.checked })} />
          </fieldset>
          <fieldset className="ex-fieldset">
            <legend className="type-label-lg-strong">Frequency</legend>
            {FREQUENCIES.map(([value, label]) => (
              <Radio key={value} name={frequencyName} label={label} disabled={off} checked={draft.frequency === value} onChange={() => change({ frequency: value })} />
            ))}
            {draft.frequency !== 'instant' && <TimePicker label="Send at" value={draft.time} disabled={off} onValueChange={(time) => change({ time })} />}
          </fieldset>
          <fieldset className="ex-fieldset">
            <legend className="type-label-lg-strong">Topics</legend>
            <Checkbox
              label="All topics" disabled={off}
              checked={draft.topics.length === TOPICS.length}
              indeterminate={draft.topics.length > 0 && draft.topics.length < TOPICS.length}
              onChange={(e) => setTopics(e.target.checked ? TOPICS : [])}
            />
            <div className="ex-nested">
              {TOPICS.map((t) => (
                <Checkbox
                  key={t} label={t} disabled={off} checked={draft.topics.includes(t)}
                  onChange={(e) => setTopics(e.target.checked ? [...draft.topics, t] : draft.topics.filter((x) => x !== t))}
                />
              ))}
            </div>
          </fieldset>
        </div>
        <form className="ex-stack ex-stack--fill" onSubmit={addKeyword} aria-label="Keywords">
          <div className="ex-row ex-row--fields">
            <TextInput ref={input} className="ex-grow" label="Keywords to follow" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            <Button type="submit" variant="secondary-subtle" disabled={!keyword.trim()}>Add</Button>
          </div>
          <div className="ex-row">
            {draft.keywords.map((k) => (
              <InputChip key={k} onRemove={() => { change({ keywords: draft.keywords.filter((x) => x !== k) }); input.current?.focus(); }}>{k}</InputChip>
            ))}
          </div>
        </form>
        <div className="ex-row ex-row--end">
          <Button variant="tertiary-subtle" disabled={!dirty || save.pending} onClick={() => setDraft(saved)}>Discard</Button>
          <Button disabled={!dirty} loading={save.pending} onClick={() => save.start(() => { setSaved(draft); setToast(true); })}>Save changes</Button>
        </div>
      </section>
      <ToastRegion>{toast && <Toast semantic="success" onClose={() => setToast(false)}>Preferences saved.</Toast>}</ToastRegion>
    </Example>
  );
}

const meta = { title: 'Kitchen Sink/Scenarios/Preferences', component: PreferencesScreen } satisfies Meta<typeof PreferencesScreen>;
export default meta;

export const Preferences: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('checkbox', { name: 'All topics' })).toBePartiallyChecked();
    await userEvent.click(canvas.getByRole('switch', { name: 'Email' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Notifications are off.');
    await userEvent.click(canvas.getByRole('switch', { name: 'Push' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Payroll' }));
    await expect(canvas.getByRole('textbox', { name: 'Keywords to follow' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(canvas.getByText('Preferences saved.')).toBeVisible(), { timeout: 3000 });
  },
};
