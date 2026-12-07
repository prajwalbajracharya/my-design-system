/**
 * Builds the standalone review page for Link: docs/link.html.
 * Same approach as build-docs.tsx (Button): real components rendered to static HTML, token + component CSS inlined,
 * README rendered. Run: npm run build-docs:link
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Link, type LinkSize, type LinkVariant } from '../src/components/Link/Link';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const VARIANTS: [LinkVariant, string][] = [['standalone', 'Standalone'], ['inline', 'Inline']];
const SIZES: [LinkSize, string][] = [['lg', 'LG'], ['md', 'MD'], ['sm', 'SM']];
const STATES = ['Rest', 'Hover', 'Focused'] as const;
type State = (typeof STATES)[number];
const force: Record<State, string | undefined> = { Rest: undefined, Hover: 'hover', Focused: 'focused' };

const link = (v: LinkVariant, s: LinkSize, st: State) => (
  <Link href="#doc" variant={v} size={s} tabIndex={-1} data-force-state={force[st]}>Learn more</Link>
);

function SetPanel() {
  return (
    <div className="set set--public" style={{ gridTemplateColumns: `max-content repeat(${STATES.length}, max-content)` }}>
      <span />
      {STATES.map((s) => <span key={s} className="set__col">{s}</span>)}
      {VARIANTS.map(([v, vl]) => (
        <Fragment key={v}>
          <span className="set__type">{vl}</span>
          {SIZES.map(([s, sl]) => (
            <Fragment key={s}>
              <span className="set__row">{sl}</span>
              {STATES.map((st) => <span key={st} className="set__cell">{link(v, s, st)}</span>)}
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
          <h3>Link</h3>
          <p>Takes a person to another page or resource. 2 styles, 3 sizes, 3 states.</p>
          <a href="#doc">Documentation</a>
        </div>
        <section className="panel">
          <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
          <p className="panel__sub">None. The arrow is a shared icon (ArrowRightIcon), not a base component.</p>
          <footer className="panel__foot">Not published • Base and hidden components</footer>
        </section>
        <section className="panel">
          <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
          <p className="panel__sub">Link: states as columns, style × size as rows.</p>
          <div className="dashed"><SetPanel /></div>
          <footer className="panel__foot">Published • Main component and component sets</footer>
        </section>
      </div>
    </div>
  );
}

const both = (node: ReactNode) => (
  <div className="inst">
    <div className="inst__m" data-theme="light">{node}</div>
    <div className="inst__m" data-theme="dark">{node}</div>
  </div>
);

function LinkTable() {
  const rows: ReactNode[] = [];
  for (const [v, vl] of VARIANTS)
    for (const [s, sl] of SIZES)
      for (const st of STATES)
        rows.push(
          <tr key={`${v}${s}${st}`}>
            <td>{both(link(v, s, st))}</td>
            <td>{vl}</td><td>{sl}</td><td>{st}</td>
            <td>{v === 'standalone' ? 'Yes' : 'No'}</td>
            <td>{v === 'inline' ? 'Yes' : 'No'}</td>
            <td>Learn more</td>
          </tr>,
        );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Style</th><th>Size</th><th>State</th><th>Has icon</th><th>Underline</th><th>Label</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

const readme = read('src/components/Link/README.md');
const docHtml = marked.parse(readme.replace(/^# Link\n/, ''), { async: false }) as string;

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Buttons &amp; Actions</p>
      <h1>Link</h1>
      <p className="lede">A Link takes a person to another page or resource. Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Documentation</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal base components in the middle, the published component set on the right. Hover and Focused are shown statically.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <h3>Link</h3>
      <p className="summary">18 instances · 2 styles × 3 sizes × 3 states · defaults: Standalone, MD, Rest</p>
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark. Rows are ordered by style, then size, then state.</p>
      <div className="scroll"><LinkTable /></div>
      <h3>In context</h3>
      <p className="note">Inline links take the size of their paragraph; Standalone sits after content.</p>
      {both(
        <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', maxWidth: '52ch' }}>
          <p className="type-text-md" style={{ margin: 0, color: 'var(--color-text-default)' }}>
            Invoices are sent on the first of each month. Change the billing contact in{' '}
            <Link href="#doc" variant="inline" tabIndex={-1}>account settings</Link>.
          </p>
          <Link href="#doc" tabIndex={-1}>View invoices</Link>
        </div>,
      )}
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: docHtml }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = read('src/components/Link/Link.css');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Link Component</title>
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
writeFileSync(resolve(root, 'docs/link.html'), html);
console.log('docs/link.html', (html.length / 1024).toFixed(0) + 'KB');
