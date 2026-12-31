import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useState, type FormEvent } from 'react';
import { Button } from '../components/Button/Button';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { InlineAlert } from '../components/InlineAlert/InlineAlert';
import { Textarea } from '../components/Textarea/Textarea';
import { TextInput } from '../components/TextInput/TextInput';
import { Example } from '../storybook/Example';

const EMPTY = { name: '', email: '', date: null as string | null, reason: '', copy: false };
type Values = typeof EMPTY;
const validate = (v: Values) => ({
  name: v.name.trim() ? undefined : 'Enter your name.',
  email: /^\S+@\S+\.\S+$/.test(v.email) ? undefined : 'Enter an email address, like name@example.com.',
  date: v.date ? undefined : 'Choose a start date.',
});

function FormValidationExample() {
  const [values, setValues] = useState(EMPTY);
  const [state, setState] = useState<'editing' | 'checked' | 'sent'>('editing');
  const change = (patch: Partial<Values>) => { setValues((v) => ({ ...v, ...patch })); if (state === 'sent') setState('editing'); };
  const found = validate(values);
  const count = Object.values(found).filter(Boolean).length;
  // Errors wait for the first submit, then clear field by field as they are fixed.
  const errors: Partial<typeof found> = state === 'checked' ? found : {};
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (count) return setState('checked');
    setValues(EMPTY);
    setState('sent');
  };
  return (
    <Example
      title="Form Validation"
      intro="Nothing is marked wrong while people are still typing. Submitting shows a summary above the form and a message on each field that says how to fix it."
      uses={['Text Input', 'Date Picker', 'Textarea', 'Checkbox', 'Inline Alert', 'Button']}
    >
      <form className="ex-card ex--narrow" noValidate onSubmit={submit} aria-label="Leave request">
        {state === 'checked' && count > 0 && (
          <InlineAlert semantic="danger" title={count === 1 ? '1 field needs attention.' : `${count} fields need attention.`}>Fix the fields marked below, then send again.</InlineAlert>
        )}
        {state === 'sent' && <InlineAlert semantic="success" title="Request sent.">You will get an answer by email.</InlineAlert>}
        <TextInput label="Name" required value={values.name} error={errors.name} onChange={(e) => change({ name: e.target.value })} />
        <TextInput label="Email" type="email" required value={values.email} error={errors.email} onChange={(e) => change({ email: e.target.value })} />
        <DatePicker label="Start date" required value={values.date} error={errors.date} onValueChange={(date) => change({ date })} />
        <Textarea label="Reason" helperText="Optional" value={values.reason} onChange={(e) => change({ reason: e.target.value })} />
        <Checkbox label="Send me a copy" checked={values.copy} onChange={(e) => change({ copy: e.target.checked })} />
        <div className="ex-row"><Button type="submit">Send request</Button></div>
      </form>
    </Example>
  );
}

const meta = { title: 'Patterns/Form Validation', component: FormValidationExample } satisfies Meta<typeof FormValidationExample>;
export default meta;

export const FormValidation: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send request' }));
    await expect(canvas.getByRole('alert')).toHaveTextContent('3 fields need attention.');
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'Ana Bell');
    await expect(canvas.getByRole('alert')).toHaveTextContent('2 fields need attention.');
  },
};
