/**
 * Builds the standalone review page for a component: docs/button.html.
 * Renders the real React components to static HTML, inlines the token CSS and component CSS,
 * and renders the component README. Run: npm run build-docs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Button, type ButtonSize, type ButtonVariant, type IconLayout } from '../src/components/Button/Button';
import { ButtonContent, type ContentColor } from '../src/internal/ButtonContent/ButtonContent';
import { LoadingBubbles } from '../src/components/LoadingBubbles/LoadingBubbles';
const BUBBLES = { inverse: 'inverse', subtle: 'neutral', prominent: 'core', danger: 'danger' } as const;
import { StarIcon } from '../src/icons/StarIcon';

const here = resolve(process.cwd(), 'scripts');
const root = resolve(here, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const VARIANTS: [ButtonVariant, string][] = [
  ['primary', 'Primary'],
  ['secondary-prominent', 'Secondary Prominent'],
  ['secondary-subtle', 'Secondary Subtle'],
  ['tertiary-prominent', 'Tertiary Prominent'],
  ['tertiary-subtle', 'Tertiary Subtle'],
];
const DESTRUCTIVE_VARIANTS: [ButtonVariant, string][] = [
  ['primary', 'Primary'],
  ['secondary-prominent', 'Secondary'],
  ['tertiary-prominent', 'Tertiary'],
];
const SIZES: [ButtonSize, string][] = [
  ['standard', 'Standard'],
  ['compact', 'Compact'],
  ['ultra-compact', 'Ultra Compact'],
];
const STATES = ['Enabled', 'Hover', 'Pressed', 'Focused', 'Disabled', 'Loading'] as const;
type State = (typeof STATES)[number];
const LAYOUTS: [IconLayout, string][] = [
  ['none', 'None'],
  ['start', 'Start'],
  ['end', 'End'],
  ['only', 'Only'],
];
const COLORS: [ContentColor, string][] = [
  ['inverse', 'Inverse'],
  ['subtle', 'Subtle'],
  ['prominent', 'Prominent'],
  ['danger', 'Danger'],
  ['disabled', 'Disabled'],
];

function stateProps(state: State): Record<string, unknown> {
  switch (state) {
    case 'Hover': return { 'data-force-state': 'hover' };
    case 'Pressed': return { 'data-force-state': 'pressed' };
    case 'Focused': return { 'data-force-state': 'focused' };
    case 'Disabled': return { disabled: true };
    case 'Loading': return { loading: true };
    default: return {};
  }
}

const btn = (v: ButtonVariant, s: ButtonSize, st: State, l: IconLayout = 'none', d = false) => (
  <Button variant={v} destructive={d} size={s} iconLayout={l} icon={l !== 'none' ? <StarIcon /> : undefined} tabIndex={-1} {...stateProps(st)}>
    Label
  </Button>
);

/* ---------- Canvas ---------- */
function BasePanel() {
  return (
    <div className="set set--base">
      <span />
      {COLORS.map(([, c]) => <span key={c} className="set__col">{c}</span>)}
      {SIZES.map(([s, sl]) => (
        <Fragment key={s}>
          <span className="set__row">{sl}</span>
          {COLORS.map(([c]) => (
            <div key={c} className={`base-cell base-cell--${c}`}>
              {LAYOUTS.map(([l]) => (
                <ButtonContent key={l} label="Label" size={s} color={c} icon={<StarIcon />} iconLayout={l} />
              ))}
              {c !== 'disabled' ? <LoadingBubbles decorative size={s} color={BUBBLES[c as keyof typeof BUBBLES]} /> : <span className="base-cell__na">no loader</span>}
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

function SetPanel({ destructive = false }: { destructive?: boolean }) {
  return (
    <div className="set set--public">
      <span />
      {STATES.map((s) => <span key={s} className="set__col">{s}</span>)}
      {(destructive ? DESTRUCTIVE_VARIANTS : VARIANTS).map(([v, vl]) => (
        <Fragment key={v}>
          <span className="set__type">{vl}</span>
          {SIZES.map(([s, sl]) => (
            <Fragment key={s}>
              <span className="set__row">{sl}</span>
              {STATES.map((st) => <span key={st} className="set__cell">{btn(v, s, st, 'none', destructive)}</span>)}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <div className="canvas__row">
        <div className="canvas__meta">
          <h3>Button</h3>
          <p>Starts an action in the current view. 5 types, 3 sizes, 6 states, 4 icon layouts.</p>
          <a href="#doc">Documentation</a>
        </div>
        <section className="panel">
          <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
          <p className="panel__sub">.Button content: label + icon layouts by content colour and size, plus the loader.</p>
          <div className="dashed"><BasePanel /></div>
          <footer className="panel__foot">Not published • Base and hidden components</footer>
        </section>
        <section className="panel">
          <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
          <p className="panel__sub">Button: states as columns, type × size as rows. Icon layout None shown; all layouts are in the variants table.</p>
          <div className="dashed"><SetPanel /></div>
          <footer className="panel__foot">Published • Main component and component sets</footer>
        </section>
      </div>
      <div className="canvas__row">
        <div className="canvas__meta">
          <h3>Destructive button</h3>
          <p>For actions that delete or can't be undone. Same Button with <code>destructive</code>: 3 types, 3 sizes, 6 states, 4 icon layouts, danger colour role.</p>
          <a href="#doc">Documentation</a>
        </div>
        <section className="panel">
          <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
          <p className="panel__sub">Reuses .Button content (Danger and Inverse colours) and the loader shown above.</p>
          <footer className="panel__foot">Not published • Base and hidden components</footer>
        </section>
        <section className="panel">
          <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
          <p className="panel__sub">Destructive button: states as columns, type × size as rows. Icon layout None shown.</p>
          <div className="dashed"><SetPanel destructive /></div>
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

function ButtonTable({ destructive = false }: { destructive?: boolean }) {
  const rows: ReactNode[] = [];
  for (const [s, sl] of SIZES)
    for (const [v, vl] of destructive ? DESTRUCTIVE_VARIANTS : VARIANTS)
      for (const st of STATES)
        for (const [l, ll] of LAYOUTS)
          rows.push(
            <tr key={`${s}${v}${st}${l}`} data-size={s}>
              <td>{both(btn(v, s, st, l, destructive))}</td>
              <td>{vl}</td><td>{sl}</td><td>{st}</td><td>{ll}</td>
              <td>{l === 'only' ? 'Label (hidden, accessible name)' : 'Label'}</td>
            </tr>,
          );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Type</th><th>Size</th><th>State</th><th>Icon layout</th><th>Label</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function ContentTable() {
  const rows: ReactNode[] = [];
  for (const [s, sl] of SIZES)
    for (const [c, cl] of COLORS)
      for (const [l, ll] of LAYOUTS)
        rows.push(
          <tr key={`${s}${c}${l}`}>
            <td>{both(<span className={`base-chip base-chip--${c}`}><ButtonContent label="Label" size={s} color={c} icon={<StarIcon />} iconLayout={l} /></span>)}</td>
            <td>{sl}</td><td>{cl}</td><td>{ll}</td><td>{l === 'only' ? 'Yes (hidden)' : 'Yes'}</td>
          </tr>,
        );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Size</th><th>Content colour</th><th>Icon layout</th><th>Has label</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

/* ---------- Page ---------- */
const readme = read('src/components/Button/README.md');
const docHtml = marked.parse(readme.replace(/^# Button\n/, ''), { async: false }) as string;

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Buttons &amp; Actions</p>
      <h1>Button</h1>
      <p className="lede">A Button starts an action in the current view. Built in React from the screenshots, using design tokens only. Sizes approved as built; the loading dots animate (static under reduced motion). v0.3.0 adds the Destructive button.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Documentation</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">The collection page layout: name and description on the left, internal base components in the middle, the published component set on the right. Hover, Pressed and Focused are shown statically.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <h3>Button</h3>
      <p className="summary">360 instances · 5 types × 3 sizes × 6 states × 4 icon layouts · defaults: Primary, Standard, Enabled, None</p>
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark. Rows are ordered by type, then state, then icon layout. Pick a size:</p>
      <div className="filter" role="group" aria-label="Size">
        <button type="button" data-f="standard" aria-pressed="true">Standard</button>
        <button type="button" data-f="compact" aria-pressed="false">Compact</button>
        <button type="button" data-f="ultra-compact" aria-pressed="false">Ultra Compact</button>
      </div>
      <div className="scroll"><ButtonTable /></div>
      <h3>Destructive button</h3>
      <p className="summary">216 instances · 3 types × 3 sizes × 6 states × 4 icon layouts · Button with <code>destructive</code> · defaults: Primary, Standard, Enabled, None</p>
      <p className="note">Same row order and size filter as above. Type here is the destructive type; in code Secondary is <code>variant="secondary-*"</code> and Tertiary is <code>variant="tertiary-*"</code> with <code>destructive</code>.</p>
      <div className="scroll"><ButtonTable destructive /></div>
      <h3>Supporting component · .Button content</h3>
      <p className="summary">60 instances · 3 sizes × 5 content colours × 4 icon layouts · internal building block, not published</p>
      <p className="note">Inverse is shown on a strong neutral fill, as it always sits on a strong background.</p>
      <div className="scroll"><ContentTable /></div>
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: docHtml }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = ['src/internal/ButtonContent/ButtonContent.css', 'src/components/LoadingBubbles/LoadingBubbles.css', 'src/components/Button/Button.css'].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<title>Button Component</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${pageCss}
</style>
<main>${body}</main>
<script>
document.querySelectorAll('.filter button').forEach(function (b) {
  b.addEventListener('click', function () {
    document.querySelectorAll('.filter button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    document.querySelectorAll('tr[data-size]').forEach(function (r) { r.hidden = r.getAttribute('data-size') !== b.dataset.f; });
  });
});
document.querySelectorAll('tr[data-size]').forEach(function (r) { r.hidden = r.getAttribute('data-size') !== 'standard'; });
</script>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/button.html'), html);
console.log('docs/button.html', (html.length / 1024).toFixed(0) + 'KB');
