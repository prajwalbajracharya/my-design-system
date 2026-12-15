/**
 * Builds the review page for Inline Alert and Toast: docs/inline-alert-and-toast.html.
 * Same approach as the other review pages: real components rendered to static HTML, token + component CSS inlined,
 * both READMEs rendered. Run: npm run build-docs:feedback
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { InlineAlert } from '../src/components/InlineAlert/InlineAlert';
import { Toast, ToastRegion, TOAST_SEMANTICS, type ToastSemantic } from '../src/components/Toast/Toast';
import { Button } from '../src/components/Button/Button';
import { FEEDBACK_FIGMA_NAME, FEEDBACK_LABEL, FEEDBACK_SEMANTICS, type FeedbackSemantic } from '../src/internal/FeedbackTone/feedbackTone';
import { InfoOutlineIcon, InfoFilledIcon, ErrorFilledIcon } from '../src/icons/FeedbackIcons';
import { StatusSuccessIcon, StatusWarningIcon } from '../src/icons/StatusIcons';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const W_OFF = 'calc(var(--size-800) * 10 + var(--space-0-75))'; // 492px, as in the Figma set
const W_ON = 'calc(var(--size-800) * 6 + var(--size-550))'; // 320px
const btn = (label: string) => <Button variant="secondary-subtle" size="compact">{label}</Button>;

const alert = (s: FeedbackSemantic, stacked: boolean, o: { icon?: boolean; action?: boolean } = {}) => (
  <div style={{ width: stacked ? W_ON : W_OFF }}>
    <InlineAlert
      semantic={s}
      stacked={stacked}
      hasIcon={o.icon ?? true}
      action={(o.action ?? true) ? btn('Undo') : undefined}
      title="Semantic Messaging."
    >
      This text provides additional context.
    </InlineAlert>
  </div>
);
const toast = (s: ToastSemantic) => (
  <Toast semantic={s} action={btn(s === 'danger' ? 'Retry' : 'Undo')} onClose={() => {}}>
    Enter a description no longer than 1-2 lines.
  </Toast>
);
const sem = (s: FeedbackSemantic) => `${FEEDBACK_LABEL[s]} (Figma: ${FEEDBACK_FIGMA_NAME[s]})`;
const TOAST_ICON: Record<ToastSemantic, string> = {
  success: 'Check, filled circle', pending: 'Exclamation, filled triangle', danger: 'Exclamation, filled circle', core: 'i, filled circle',
};

function Row({ name, desc, base, set }: { name: string; desc: string; base: ReactNode; set: ReactNode }) {
  return (
    <div className="canvas__row" style={{ marginBottom: 'var(--space-stack-lg)' }}>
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
        {set}
        <footer className="panel__foot">Published • Main component and component sets</footer>
      </section>
    </div>
  );
}

function ToneBase() {
  return (
    <>
      <p className="panel__sub">.feedback-tone: fill, border, accent bar, text and icon colour per semantic. CSS only.</p>
      <div className="set" style={{ gridTemplateColumns: 'repeat(3, max-content)', rowGap: 'var(--space-stack-md)' }}>
        {FEEDBACK_SEMANTICS.map((s) => (
          <span key={s} className="base-cell">
            <span
              className={`ds-feedback ds-feedback--${s}`}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-xs)', padding: 'var(--space-inset-xs)', width: 'var(--size-900)', border: 'var(--border-width-standard) solid var(--ds-feedback-border)', borderInlineStart: 'var(--space-0-25) solid var(--ds-feedback-accent)', borderRadius: 'var(--corner-radius-200)' }}
            >
              <span className="ds-feedback__icon" style={{ width: 'var(--size-200)', height: 'var(--size-200)' }}><InfoOutlineIcon /></span>
              <span style={{ font: 'var(--text-style-label-sm-font)' }}>Aa</span>
            </span>
            <span>{FEEDBACK_LABEL[s]}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function IconBase() {
  const icons: [string, ReactNode, string][] = [
    ['Info outline (Inline Alert)', <InfoOutlineIcon />, 'var(--size-200)'],
    ['Success', <StatusSuccessIcon />, 'var(--icon-size-300)'],
    ['Pending', <StatusWarningIcon />, 'var(--icon-size-300)'],
    ['Danger', <ErrorFilledIcon />, 'var(--icon-size-300)'],
    ['Core', <InfoFilledIcon />, 'var(--icon-size-300)'],
  ];
  return (
    <>
      <p className="panel__sub">Status glyphs. Toast reuses the Status Indicator success and warning glyphs and adds error and info.</p>
      <div className="set" style={{ gridTemplateColumns: 'repeat(5, max-content)' }}>
        {icons.map(([l, i, z]) => (
          <span key={l} className="base-cell">
            <span style={{ display: 'inline-flex', width: z, height: z, color: 'var(--color-icon-default)' }}>{i}</span>
            <span>{l}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function AlertSet() {
  return (
    <div className="dashed">
      <div className="set" style={{ gridTemplateColumns: `max-content max-content ${W_ON}`, alignItems: 'start', rowGap: 'var(--space-stack-lg)', columnGap: 'var(--space-layout-gutter)' }}>
        <span /><span className="set__col">Stacked: Off (default)</span><span className="set__col">Stacked: On (containers narrower than 400px)</span>
        {FEEDBACK_SEMANTICS.map((s) => (
          <Fragment key={s}>
            <span className="set__row">{sem(s)}</span>
            {alert(s, false)}
            {alert(s, true)}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <Row
        name="Inline Alert"
        desc="Persistent message inside the page. 6 semantics, Stacked Off/On, optional icon and action."
        base={<><ToneBase /><div style={{ height: 'var(--space-stack-lg)' }} /><IconBase /></>}
        set={<AlertSet />}
      />
      <Row
        name="Toast"
        desc="Temporary message about something that just happened. 4 semantics, action and close. Appears top right in a Toast Region."
        base={<p className="panel__sub">Uses the same .feedback-tone (accent bar) and status glyphs. Close is Button Tertiary Subtle, compact, icon only.</p>}
        set={<div className="dashed"><p className="panel__sub">Toast Region (position static here; fixed at the top right in apps).</p><ToastRegion position="static" style={{ width: 'var(--component-toast-max-width)' }}>{TOAST_SEMANTICS.map((s) => <Fragment key={s}>{toast(s)}</Fragment>)}</ToastRegion></div>}
      />
    </div>
  );
}

const both = (node: ReactNode) => (
  <div className="inst">
    <div className="inst__m" data-theme="light">{node}</div>
    <div className="inst__m" data-theme="dark">{node}</div>
  </div>
);

function AlertTable() {
  const rows: ReactNode[] = [];
  for (const s of FEEDBACK_SEMANTICS)
    for (const stacked of [false, true])
      rows.push(
        <tr key={`${s}${stacked}`}>
          <td>{both(alert(s, stacked))}</td>
          <td>{sem(s)}</td><td>Yes</td><td>Yes</td><td>Button: "Undo"</td><td>{stacked ? 'On' : 'Off'}</td>
        </tr>,
      );
  for (const [icon, action] of [[false, true], [true, false], [false, false]] as const)
    rows.push(
      <tr key={`b${icon}${action}`}>
        <td>{both(alert('core', false, { icon, action }))}</td>
        <td>{sem('core')}</td><td>{icon ? 'Yes' : 'No'}</td><td>{action ? 'Yes' : 'No'}</td><td>{action ? 'Button: "Undo"' : '— (hidden)'}</td><td>Off</td>
      </tr>,
    );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Semantic</th><th>Has Icon</th><th>Has Action</th><th>Action</th><th>Stacked</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function ToastTable() {
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Semantic</th><th>Icon</th><th>Action</th><th>Has Close</th></tr></thead>
      <tbody>
        {TOAST_SEMANTICS.map((s) => (
          <tr key={s}>
            <td>{both(toast(s))}</td>
            <td>{sem(s)}</td><td>{TOAST_ICON[s]}</td><td>Button: "{s === 'danger' ? 'Retry' : 'Undo'}"</td><td>Yes</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const md = (p: string, title: string) =>
  marked.parse(read(p).replace(new RegExp(`^# ${title}\\n`), `<h2 class="doc-title">${title}</h2>\n`), { async: false }) as string;

const ROLE: Record<FeedbackSemantic, string> = { core: 'core', danger: 'danger', pending: 'pending', success: 'success', support: 'support', neutral: '' };

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Status &amp; Feedback Indicators</p>
      <h1>Inline Alert and Toast</h1>
      <p className="lede">Messages that tell people what happened or what needs attention. Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Documentation</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal base components in the middle, the published component sets on the right.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <h3>Inline Alert</h3>
      <p className="summary">12 variants · 6 semantics × Stacked Off/On · Has Icon and Has Action are boolean properties (3 extra rows show them off) · defaults: Core, Stacked Off, Has Icon Yes</p>
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark. Rows are ordered by semantic (Figma order), then Stacked. Semantic names are the token role names; the Figma name is in brackets.</p>
      <div className="scroll"><AlertTable /></div>
      <h3>Toast</h3>
      <p className="summary">4 variants · Success, Pending, Danger, Core · each with an action and close · default: Core · shown in a Toast Region</p>
      <p className="note">Rows in Figma order.</p>
      <div className="scroll"><ToastTable /></div>
      <h3>Supporting component · .feedback-tone</h3>
      <p className="note">Internal CSS building block shared by both: one class per semantic sets fill, border, accent bar, text and icon colour. Not published.</p>
      <div className="scroll">
        <table className="vt">
          <thead><tr><th>Semantic</th><th>Fill</th><th>Border (Inline Alert)</th><th>Accent bar (Toast)</th><th>Text</th><th>Icon</th></tr></thead>
          <tbody>
            {FEEDBACK_SEMANTICS.map((s) => {
              const r = ROLE[s];
              return (
                <tr key={s}>
                  <td>{sem(s)}</td>
                  <td><code>{r ? `background-${r}-subtle` : 'background-surface-default'}</code></td>
                  <td><code>{r ? `border-${r}-subtle` : 'border-neutral-subtle'}</code></td>
                  <td><code>{r ? `border-${r}-strong` : 'border-neutral-strong'}</code></td>
                  <td><code>{r ? `text-${r}` : 'text-default'}</code></td>
                  <td><code>{r ? `icon-${r}` : 'icon-default'}</code></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: md('src/components/InlineAlert/README.md', 'Inline Alert') }} />
      <div dangerouslySetInnerHTML={{ __html: md('src/components/Toast/README.md', 'Toast') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ButtonContent/ButtonContent.css', 'src/components/Button/Button.css',
  'src/internal/FeedbackTone/FeedbackTone.css', 'src/components/InlineAlert/InlineAlert.css', 'src/components/Toast/Toast.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Inline Alert and Toast</title>
<meta name="claude:search" content="Design system review page for the Inline Alert and Toast components. Shows the component sets in light and dark mode, variants tables with live rendered instances for every semantic, and the full component documentation. A UI component spec sheet, like a Figma component page or Storybook docs.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${pageCss}
.doc-title { font: var(--text-style-titling-title-lg-font); margin-top: var(--space-stack-xl); }
.inst__m { padding: var(--space-inset-md); }
</style>
<main>${body}</main>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/inline-alert-and-toast.html'), html);
console.log('docs/inline-alert-and-toast.html', (html.length / 1024).toFixed(0) + 'KB');
