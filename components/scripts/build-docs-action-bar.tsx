/**
 * Builds the standalone review page for Action Bar: docs/action-bar.html.
 * Same approach as build-docs.tsx (Button): real components rendered to static HTML, token + component CSS inlined,
 * README rendered. Run: npm run build-docs:action-bar
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { ActionBar, type ActionBarAction } from '../src/components/ActionBar/ActionBar';
import { Button } from '../src/components/Button/Button';
import { MailIcon } from '../src/icons/MailIcon';
import { PlusIcon } from '../src/icons/PlusIcon';
import { CheckIcon } from '../src/icons/CheckIcon';
import { MoreIcon } from '../src/icons/MoreIcon';
import { CloseIcon } from '../src/icons/CloseIcon';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const noop = () => {};

const ACTIONS: ActionBarAction[] = [
  { id: 'email', label: 'Email', icon: <MailIcon /> },
  { id: 'add', label: 'Add to list', icon: <PlusIcon /> },
  { id: 'approve', label: 'Approve', icon: <CheckIcon /> },
  { id: 'more', label: 'More actions', icon: <MoreIcon />, opensMenu: true },
];
const STATES = ['Enabled', 'Hover', 'Pressed', 'Focused', 'Disabled'] as const;
type State = (typeof STATES)[number];
const stateProps = (s: State): Record<string, unknown> =>
  s === 'Disabled' ? { disabled: true } : s === 'Enabled' ? {} : { 'data-force-state': s.toLowerCase() };

const ITEM_ICONS: [string, ReactNode][] = [['Close', <CloseIcon />], ['Mail', <MailIcon />], ['More', <MoreIcon />]];

const item = (st: State, icon: ReactNode = <CloseIcon />, label = 'Close') => (
  <Button className="ds-action-bar__item" variant="tertiary-subtle" size="compact" iconLayout="only" icon={icon} tabIndex={-1} {...stateProps(st)}>
    {label}
  </Button>
);
/** An item on the bar's surface, without the rest of the bar. */
const onBar = (node: ReactNode) => <span className="ds-action-bar ab-chip">{node}</span>;

const bar = (p: Partial<Parameters<typeof ActionBar>[0]> = {}) => (
  <ActionBar count={2} actions={ACTIONS} onClose={noop} {...p} />
);
const VARIANTS: [string, string, string, ReactNode][] = [
  ['Default', '2', 'No', bar()],
  ['One selected', '1', 'No', bar({ count: 1 })],
  ['Disabled action', '2', 'Yes (Approve)', bar({ actions: ACTIONS.map((a) => (a.id === 'approve' ? { ...a, disabled: true } : a)) })],
  ['Two actions', '2', 'No', bar({ actions: ACTIONS.slice(0, 1).concat(ACTIONS.slice(3)) })],
  ['Fixed width (360px)', '2', 'No', bar({ style: { width: '360px' } })],
];

/* ---------- Canvas ---------- */
function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <div className="canvas__row">
        <div className="canvas__meta">
          <h3>Action Bar</h3>
          <p>Shows how many items are selected and the actions that apply to all of them.</p>
          <a href="#doc">Documentation</a>
        </div>
        <section className="panel">
          <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
          <p className="panel__sub">.Action bar item: the public Button (Tertiary Subtle, Compact, Icon only) re-coloured for the inverse surface. States as columns.</p>
          <div className="dashed">
            <div className="set set--ab">
              <span />
              {STATES.map((s) => <span key={s} className="set__col">{s}</span>)}
              {ITEM_ICONS.map(([n, ic]) => (
                <Fragment key={n}>
                  <span className="set__row">{n}</span>
                  {STATES.map((s) => <span key={s} className="set__cell">{onBar(item(s, ic, n))}</span>)}
                </Fragment>
              ))}
            </div>
          </div>
          <footer className="panel__foot">Not published • Base and hidden components</footer>
        </section>
        <section className="panel">
          <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
          <p className="panel__sub">Action Bar: one size. Rows show the count, a disabled action, fewer actions and a fixed width.</p>
          <div className="dashed">
            <div className="ab-stack">{VARIANTS.map(([n, , , node]) => <div key={n} className="ab-row"><span className="set__row">{n}</span>{node}</div>)}</div>
          </div>
          <footer className="panel__foot">Published • Main component and component sets</footer>
        </section>
      </div>
    </div>
  );
}

/* ---------- Variants tables ---------- */
const both = (node: ReactNode) => (
  <div className="inst">
    <div className="inst__m" data-theme="light">{node}</div>
    <div className="inst__m" data-theme="dark">{node}</div>
  </div>
);

function BarTable() {
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Example</th><th>Count</th><th>Actions</th><th>Disabled action</th><th>Close</th></tr></thead>
      <tbody>
        {VARIANTS.map(([n, c, d, node], i) => (
          <tr key={n}>
            <td>{both(node)}</td><td>{n}</td><td>{c} selected</td><td>{i === 3 ? 2 : 4}</td><td>{d}</td><td>Yes</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ItemTable() {
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Icon</th><th>State</th><th>Label</th></tr></thead>
      <tbody>
        {ITEM_ICONS.flatMap(([n, ic]) =>
          STATES.map((s) => (
            <tr key={n + s}><td>{both(onBar(item(s, ic, n)))}</td><td>{n}</td><td>{s}</td><td>{n} (hidden, accessible name)</td></tr>
          )),
        )}
      </tbody>
    </table>
  );
}

/* ---------- Page ---------- */
const readme = read('src/components/ActionBar/README.md');
const docHtml = marked.parse(readme.replace(/^# Action Bar\n/, ''), { async: false }) as string;

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Buttons &amp; Actions</p>
      <h1>Action Bar</h1>
      <p className="lede">An Action Bar appears while items are selected. It shows the count and the actions for the selection. Built in React from one screenshot, using design tokens only; sizes are guesses for review.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Documentation</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal base parts in the middle, the published component on the right. Hover, Pressed and Focused are shown statically. In dark mode the bar flips to the light inverse surface, like a snackbar.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <h3>Action Bar</h3>
      <p className="summary">5 example instances · 1 size · content driven (count, list of actions) · default: 2 selected, 4 actions + Close</p>
      <p className="note">Action Bar has no Figma-style variant properties; its look changes only with its content. Each row is one example, rendered live in light and dark.</p>
      <div className="scroll"><BarTable /></div>
      <h3>Supporting component · .Action bar item</h3>
      <p className="summary">15 instances · 3 icons × 5 states · internal: the public Button re-coloured, not a separate component</p>
      <p className="note">Rows ordered by icon, then state.</p>
      <div className="scroll"><ItemTable /></div>
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: docHtml }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ButtonContent/ButtonContent.css',
  'src/components/Button/Button.css',
  'src/components/ActionBar/ActionBar.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');
const extraCss = `
.set--ab { grid-template-columns: max-content repeat(5, max-content); }
.ab-chip { padding-inline: var(--space-inset-xs); gap: var(--space-0); }
.ab-stack { display: grid; gap: var(--space-stack-md); }
.ab-row { display: grid; gap: var(--space-stack-xs); justify-items: start; }
`;

const html = `<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Action Bar Component</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${pageCss}
${extraCss}
</style>
<main>${body}</main>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/action-bar.html'), html);
console.log('docs/action-bar.html', (html.length / 1024).toFixed(0) + 'KB');
