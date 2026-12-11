/**
 * Builds the review page for Progress Bar + Stepper: docs/progress-and-stepper.html.
 * Same approach as the other build-docs scripts: real components rendered to static HTML, token + component CSS
 * inlined, READMEs rendered. Run: npm run build-docs:progress
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { ProgressBar, type ProgressBarLabelLayout, type ProgressBarSemantic, type ProgressBarSize } from '../src/components/ProgressBar/ProgressBar';
import { EXAMPLES } from '../src/components/ProgressBar/examples';
import { Stepper } from '../src/components/Stepper/Stepper';
import { stepsOf } from '../src/components/Stepper/examples';
import { ProgressTrack, type ProgressTrackThickness, type ProgressTrackTone } from '../src/internal/ProgressTrack/ProgressTrack';
import { StepIndicator, type StepStatus } from '../src/internal/StepIndicator/StepIndicator';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const SEMANTICS: [ProgressBarSemantic, string][] = [['info', 'Info'], ['warning', 'Warning'], ['error', 'Error'], ['success', 'Success']];
const LAYOUTS: [ProgressBarLabelLayout, string][] = [['top', 'Label Top'], ['bottom', 'Label Bottom'], ['big-number', 'Big Number']];
const SIZES: [ProgressBarSize, string][] = [['standard', 'Standard'], ['compact', 'Compact']];
const STEP_COUNTS = [3, 4, 5, 6];

const pb = (s: ProgressBarSemantic, z: ProgressBarSize, l: ProgressBarLabelLayout) => (
  <div style={{ width: 280 }}>
    <ProgressBar
      label="Document upload"
      value={EXAMPLES[s].value}
      semantic={s}
      size={z}
      labelLayout={l}
      helperText={EXAMPLES[s].helperText}
      action={EXAMPLES[s].action ? { label: EXAMPLES[s].action!, onClick: () => {} } : undefined}
    />
  </div>
);
const stepper = (n: number, w = 1100, clickable?: 'rest' | 'hover' | 'focused') => (
  <div style={{ width: w }}>
    <Stepper
      steps={stepsOf(n)}
      currentStep={clickable ? 2 : 1}
      currentStepProgress={30}
      aria-label={`${n}-step example`}
      onStepClick={clickable ? () => {} : undefined}
      data-force-state={clickable && clickable !== 'rest' ? clickable : undefined}
    />
  </div>
);
const indet = (z: ProgressBarSize, l: ProgressBarLabelLayout) => (
  <div style={{ width: 280 }}>
    <ProgressBar label="Document upload" indeterminate size={z} labelLayout={l} helperText="Preparing files…" />
  </div>
);
const INDET_LAYOUTS = LAYOUTS.filter(([l]) => l !== 'big-number');
const CLICK_STATES: ['rest' | 'hover' | 'focused', string][] = [['rest', 'Enabled'], ['hover', 'Hover'], ['focused', 'Focused']];

const TRACK_TONES: [ProgressTrackTone, string, boolean?][] = [['core', 'core (Info)'], ['pending', 'pending (Warning)'], ['danger', 'danger (Error)'], ['success', 'success (Success)'], ['stepper', 'stepper'], ['stepper', 'stepper, emphasis (current)', true]];
const THICK: [ProgressTrackThickness, string][] = [['standard', 'Standard 8px'], ['compact', 'Compact 4px'], ['segment', 'Segment 6px']];
const STATUSES: [StepStatus, string][] = [['complete', 'Complete'], ['current', 'Current'], ['upcoming', 'Upcoming']];
const track = (t: ProgressTrackTone, k: ProgressTrackThickness, e?: boolean) => (
  <div style={{ width: 120 }}><ProgressTrack percent={t === 'success' ? 100 : 70} tone={t} thickness={k} emphasis={e} /></div>
);

function ProgressSet() {
  return (
    <div className="set" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)', alignItems: 'start' }}>
      <span />
      {SIZES.map(([, l]) => <span key={l} className="set__col">{l}</span>)}
      {SEMANTICS.map(([s, sl]) => (
        <Fragment key={s}>
          <span className="set__type">{sl}</span>
          {LAYOUTS.map(([l, ll]) => (
            <Fragment key={l}>
              <span className="set__row">{ll}</span>
              {SIZES.map(([z]) => <span key={z}>{pb(s, z, l)}</span>)}
            </Fragment>
          ))}
        </Fragment>
      ))}
      <span className="set__type">Indeterminate (Info)</span>
      {INDET_LAYOUTS.map(([l, ll]) => (
        <Fragment key={l}>
          <span className="set__row">{ll}</span>
          {SIZES.map(([z]) => <span key={z}>{indet(z, l)}</span>)}
        </Fragment>
      ))}
    </div>
  );
}
function TrackBase() {
  return (
    <div className="set" style={{ gridTemplateColumns: 'max-content repeat(3, max-content)' }}>
      <span />
      {THICK.map(([, l]) => <span key={l} className="set__col">{l}</span>)}
      {TRACK_TONES.map(([t, tl, e]) => (
        <Fragment key={tl}>
          <span className="set__row">{tl}</span>
          {THICK.map(([k]) => <span key={k} className="set__cell">{track(t, k, e)}</span>)}
        </Fragment>
      ))}
    </div>
  );
}
function IndicatorBase() {
  return (
    <div className="set" style={{ gridTemplateColumns: `repeat(3, max-content)` }}>
      {STATUSES.map(([, l]) => <span key={l} className="set__col">{l}</span>)}
      {STATUSES.map(([s]) => <span key={s} className="set__cell base-cell"><StepIndicator status={s} number={s === 'current' ? 2 : 3} /></span>)}
    </div>
  );
}
function StepperSet() {
  return (
    <div className="set" style={{ gridTemplateColumns: 'max-content max-content', rowGap: 'var(--space-stack-lg)' }}>
      {STEP_COUNTS.map((n) => (
        <Fragment key={n}>
          <span className="set__row"># of steps {n}</span>
          {stepper(n)}
        </Fragment>
      ))}
      {CLICK_STATES.map(([st, sl]) => (
        <Fragment key={st}>
          <span className="set__row">Clickable · {sl}</span>
          {stepper(4, 1100, st)}
        </Fragment>
      ))}
    </div>
  );
}

function Row({ name, desc, base, set }: { name: string; desc: string; base: ReactNode; set: ReactNode }) {
  return (
    <div className="canvas__row">
      <div className="canvas__meta">
        <h3>{name}</h3>
        <p>{desc}</p>
        <a href="#doc">Documentation</a>
      </div>
      <section className="panel">
        <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
        {base}
        <footer className="panel__foot">Not published • Base and hidden components</footer>
      </section>
      <section className="panel">
        <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
        <div className="dashed">{set}</div>
        <footer className="panel__foot">Published • Main component and component sets</footer>
      </section>
    </div>
  );
}

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <div style={{ display: 'grid', gap: 'var(--space-layout-section)' }}>
        <Row
          name="Progress Bar"
          desc="How far a task of known length has got, and how it is going. 4 semantics, 2 sizes, 3 label layouts."
          base={<><p className="panel__sub">.ProgressTrack: track + fill. Tone × thickness.</p><div className="dashed"><TrackBase /></div></>}
          set={<ProgressSet />}
        />
        <Row
          name="Stepper"
          desc="Where a person is in a 3 to 6 step flow. Shares ProgressTrack (segment)."
          base={<><p className="panel__sub">.StepIndicator: 20px circle per step state. Also uses .ProgressTrack (segment).</p><div className="dashed"><IndicatorBase /></div></>}
          set={<StepperSet />}
        />
      </div>
    </div>
  );
}

const both = (node: ReactNode, stack = false) => (
  <div className={stack ? 'inst inst--stack' : 'inst'}>
    <div className="inst__m" data-theme="light">{node}</div>
    <div className="inst__m" data-theme="dark">{node}</div>
  </div>
);
const yn = (b: boolean) => (b ? 'Yes' : 'No');

function ProgressTable() {
  const rows: ReactNode[] = [];
  for (const [s, sl] of SEMANTICS)
    for (const [z, zl] of SIZES)
      for (const [l, ll] of LAYOUTS) {
        const ex = EXAMPLES[s];
        rows.push(
          <tr key={`${s}${z}${l}`}>
            <td>{both(pb(s, z, l))}</td>
            <td>{sl}</td><td>{zl}</td><td>{ll}</td>
            <td>{ex.value}%</td>
            <td>{ex.helperText}</td>
            <td>{yn(s !== 'info')}</td>
            <td>No</td>
            <td>{ex.action ? `Link: ${ex.action}` : '— (hidden)'}</td>
          </tr>,
        );
      }
  for (const [z, zl] of SIZES)
    for (const [l, ll] of INDET_LAYOUTS)
      rows.push(
        <tr key={`ind${z}${l}`}>
          <td>{both(indet(z, l))}</td>
          <td>Info</td><td>{zl}</td><td>{ll}</td>
          <td>— (none)</td><td>Preparing files…</td><td>No</td><td>Yes</td><td>— (hidden)</td>
        </tr>,
      );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Semantic</th><th>Size</th><th>Label layout</th><th>Value</th><th>Helper text</th><th>Has icon</th><th>Indeterminate</th><th>Action</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}
function StepperTable() {
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th># of steps</th><th>Complete</th><th>Current</th><th>Upcoming</th><th>Current fill</th><th>Clickable</th><th>State</th></tr></thead>
      <tbody>
        {STEP_COUNTS.map((n) => (
          <tr key={n}>
            <td>{both(stepper(n, 900), true)}</td>
            <td>{n}</td><td>1</td><td>Step 2</td><td>{n - 2}</td><td>30% (example)</td><td>No</td><td>—</td>
          </tr>
        ))}
        {CLICK_STATES.map(([st, sl]) => (
          <tr key={st}>
            <td>{both(stepper(4, 900, st), true)}</td>
            <td>4</td><td>2</td><td>Step 3</td><td>1</td><td>30% (example)</td><td>Yes (completed steps)</td><td>{sl}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function TrackTable() {
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Tone</th><th>Thickness</th><th>Emphasis</th></tr></thead>
      <tbody>
        {TRACK_TONES.flatMap(([t, tl, e]) =>
          THICK.map(([k, kl]) => (
            <tr key={tl + k}><td>{both(track(t, k, e))}</td><td>{tl}</td><td>{kl}</td><td>{yn(!!e)}</td></tr>
          )),
        )}
      </tbody>
    </table>
  );
}
function IndicatorTable() {
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Status</th><th>Content</th></tr></thead>
      <tbody>
        {STATUSES.map(([s, sl]) => (
          <tr key={s}><td>{both(<StepIndicator status={s} number={2} />)}</td><td>{sl}</td><td>{s === 'complete' ? 'Check icon' : 'Step number'}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

const md = (p: string, title: string) => marked.parse(read(p).replace(new RegExp(`^# ${title}\\n`), ''), { async: false }) as string;

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Status &amp; Feedback Indicators</p>
      <h1>Progress Bar &amp; Stepper</h1>
      <p className="lede">Progress Bar shows how far a task has got; Stepper shows where a person is in a multi-step flow. Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Progress Bar docs</a><a href="#doc-stepper">Stepper docs</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">One row per component: name and description, internal base components, then the published set laid out as in Figma.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <h3>Progress Bar</h3>
      <p className="summary">28 instances · 4 semantics × 2 sizes × 3 label layouts, plus 4 indeterminate (Info, Label Top/Bottom) · defaults: Info, Standard, Label Top</p>
      <p className="note">Each row is one variant, rendered live in light and dark. Rows are ordered by semantic, then size, then label layout; indeterminate last. Indeterminate fills slide live on this page.</p>
      <div className="scroll"><ProgressTable /></div>
      <h3>Supporting component · .ProgressTrack</h3>
      <p className="summary">18 instances · 6 tones × 3 thicknesses · internal building block (Progress Bar and Stepper)</p>
      <p className="note">Track + fill only; the parent supplies the ARIA.</p>
      <div className="scroll"><TrackTable /></div>
      <h3>Stepper</h3>
      <p className="summary">7 instances · # of steps 3 to 6, plus clickable completed steps in Enabled, Hover, Focused · each shows Complete, Current and Upcoming</p>
      <p className="note">Each row is one variant; light above, dark below.</p>
      <div className="scroll"><StepperTable /></div>
      <h3>Supporting component · .StepIndicator</h3>
      <p className="summary">3 instances · Complete, Current, Upcoming · internal building block</p>
      <div className="scroll"><IndicatorTable /></div>
    </section>
    <section id="doc" className="sec doc">
      <h2>Progress Bar documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: md('src/components/ProgressBar/README.md', 'Progress Bar') }} />
    </section>
    <section id="doc-stepper" className="sec doc">
      <h2>Stepper documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: md('src/components/Stepper/README.md', 'Stepper') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ProgressTrack/ProgressTrack.css',
  'src/internal/StepIndicator/StepIndicator.css',
  'src/components/ProgressBar/ProgressBar.css',
  'src/components/Stepper/Stepper.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css') + `
.inst--stack { flex-direction: column; }
.inst--stack .inst__m { justify-content: flex-start; padding: var(--space-inset-md); }
.canvas__row .panel .set { color: var(--color-text-subtle); }
`;

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Progress Bar &amp; Stepper</title>
<meta name="claude:search" content="Design system review page for the Progress Bar and Stepper components. Shows the live component set on a Figma-style canvas in light and dark, variant tables for every semantic, size and label layout, and the full usage documentation. Similar to a component spec sheet or Storybook docs page.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${pageCss}
</style>
<main>${body}</main>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/progress-and-stepper.html'), html);
console.log('docs/progress-and-stepper.html', (html.length / 1024).toFixed(0) + 'KB');
