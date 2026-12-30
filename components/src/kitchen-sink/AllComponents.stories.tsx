import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Link } from '../components/Link/Link';
import { catalogue, LEVELS } from '../storybook/catalogue';
import '../storybook/example.css';
import './all-components.css';

/** Generated from the component stories. Nothing to edit here when a component is added or changed. */
function AllComponentsPage() {
  return (
    <div className="ex ex--wide">
      <header className="ex-stack-xs">
        <h1 className="type-titling-title-lg">All Components</h1>
        <p className="type-text-md ex-subtle">{catalogue.length} components, grouped by level and rendered from their own stories.</p>
      </header>
      {LEVELS.map((level) => {
        const entries = catalogue.filter((c) => c.level === level);
        return (
          <section key={level} className="ex-stack ex-stack--fill" aria-label={level}>
            <h2 className="type-titling-title-sm">{level} ({entries.length})</h2>
            {entries.map(({ name, href, Preview }) => (
              <article key={name} className="ex-card">
                <div className="ex-row ex-row--between">
                  <h3 className="type-label-lg-strong">{name}</h3>
                  <Link href={href} target="_top" size="sm" aria-label={`Open ${name} docs`}>Docs</Link>
                </div>
                <div className="ac-preview" tabIndex={0} role="group" aria-label={`${name} preview`}><Preview /></div>
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}

const meta = {
  title: 'Kitchen Sink/All Components',
  component: AllComponentsPage,
  // Each component's own stories run the accessibility checks.
  parameters: { a11y: { test: 'off' } },
} satisfies Meta<typeof AllComponentsPage>;
export default meta;

export const AllComponents: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article')).toHaveLength(catalogue.length);
  },
};
