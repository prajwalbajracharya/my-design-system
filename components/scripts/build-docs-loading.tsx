/**
 * Builds the review page for Loading Bubbles and Skeleton: docs/loading.html.
 * Same approach as the other review pages: real components rendered to static HTML, token + component CSS inlined,
 * READMEs rendered. Run: npm run build-docs:loading
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import {
  LoadingBubbles, LOADING_BUBBLES_COLORS, LOADING_BUBBLES_PHASES, LOADING_BUBBLES_SIZES,
  type LoadingBubblesColor, type LoadingBubblesPhase, type LoadingBubblesSize,
} from '../src/components/LoadingBubbles/LoadingBubbles';
import { Skeleton, SKELETON_TEXT_SIZES } from '../src/components/Skeleton/Skeleton';
import { Button } from '../src/components/Button/Button';
import { AiTag } from '../src/components/AiTag/AiTag';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const cap = (s: string) => (s === 'ai' ? 'AI' : s[0].toUpperCase() + s.slice(1).replace('-', ' '));
const DOTS: Record<LoadingBubblesSize, [number, number, number]> = { standard: [12, 8, 4], compact: [9, 6, 3], 'ultra-compact': [6, 4, 2] };
const FRAME: Record<LoadingBubblesPhase, ('L' | 'M' | 'S')[]> = { 1: ['L', 'M', 'S'], 2: ['S', 'L', 'M'], 3: ['M', 'S', 'L'] };
const dotsText = (z: LoadingBubblesSize, p: LoadingBubblesPhase) => {
  const [l, m, s] = DOTS[z];
  return FRAME[p].map((k) => ({ L: l, M: m, S: s })[k]).join(' / ') + 'px';
};

const surface = (c: LoadingBubblesColor): CSSProperties => ({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 'var(--size-1000)', minHeight: 'var(--size-700)',
  borderRadius: 'var(--corner-radius-200)',
  background: c === 'inverse' ? 'var(--color-background-neutral-strong)' : 'var(--color-background-neutral-subtle)',
});
const bub = (z: LoadingBubblesSize, c: LoadingBubblesColor, p?: LoadingBubblesPhase) => (
  <span style={surface(c)}><LoadingBubbles decorative size={z} color={c} phase={p} /></span>
);

function BubblesGrid({ size }: { size: LoadingBubblesSize }) {
  return (
    <div className="set" style={{ gridTemplateColumns: 'max-content repeat(4, max-content)' }}>
      <span className="set__row"><strong>{cap(size)}</strong></span>
      {LOADING_BUBBLES_PHASES.map((p) => <span key={p} className="set__col">Phase {p}</span>)}
      <span className="set__col">Animated</span>
      {LOADING_BUBBLES_COLORS.map((c) => (
        <Fragment key={c}>
          <span className="set__row">{cap(c)}</span>
          {LOADING_BUBBLES_PHASES.map((p) => <span key={p} className="set__cell">{bub(size, c, p)}</span>)}
          <span className="set__cell">{bub(size, c)}</span>
        </Fragment>
      ))}
    </div>
  );
}

function SkeletonSet() {
  return (
    <div className="set" style={{ gridTemplateColumns: 'repeat(3, max-content)', alignItems: 'start' }}>
      <span className="set__col">Rectangle</span><span className="set__col">Circle</span><span className="set__col">Text (SM · MD · LG)</span>
      <span className="set__cell"><Skeleton /></span>
      <span className="set__cell"><Skeleton shape="circle" /></span>
      <span className="set__cell" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--component-skeleton-text-gap)', width: 'var(--size-1000)' }}>
        {SKELETON_TEXT_SIZES.map((z) => <Skeleton key={z} shape="text" size={z} />)}
      </span>
    </div>
  );
}

function Row({ name, desc, base, set, sub }: { name: string; desc: string; base: ReactNode; set: ReactNode; sub: string }) {
  return (
    <div className="canvas__row" style={{ marginBottom: 'var(--space-stack-lg)' }}>
      <div className="canvas__meta">
        <h3>{name}</h3>
        <p>{desc}</p>
        <a href={`#doc-${name.toLowerCase().replace(/ /g, '-')}`}>Documentation</a>
      </div>
      <section className="panel">
        <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
        {base}
        <footer className="panel__foot">Not published • Base and hidden components</footer>
      </section>
      <section className="panel">
        <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
        <p className="panel__sub">{sub}</p>
        <div className="dashed">{set}</div>
        <footer className="panel__foot">Published • Main component and component sets</footer>
      </section>
    </div>
  );
}
const none = <p className="panel__sub">None.</p>;

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'} · Status &amp; Feedback Indicators · Loading</div>
      <Row name="Loading Bubbles" desc="Three dots cycling large, medium, small: the shared loader used by Button, AI Tag and future components."
        base={none} sub="Per size: colours as rows, the three phases (frozen) plus the live animation as columns."
        set={<div style={{ display: 'grid', gap: 'var(--space-stack-lg)' }}>{LOADING_BUBBLES_SIZES.map((z) => <BubblesGrid key={z} size={z} />)}</div>} />
      <Row name="Skeleton" desc="Grey placeholder in the shape of loading content: rectangle, circle or text bars."
        base={none} sub="Shapes as columns; Text in its three sizes." set={<SkeletonSet />} />
    </div>
  );
}

const both = (node: ReactNode) => (
  <div className="inst">
    <div className="inst__m" data-theme="light">{node}</div>
    <div className="inst__m" data-theme="dark">{node}</div>
  </div>
);

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="scroll">
      <table className="vt">
        <thead><tr><th>Instance (light · dark)</th>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}><td>{both(r[0])}</td>{r.slice(1).map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const md = (p: string, title: string, id: string) =>
  `<div id="${id}">` + (marked.parse(read(p).replace(new RegExp(`^# ${title}\\n`), `<h2 class="doc-title">${title}</h2>\n`), { async: false }) as string) + '</div>';

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Status &amp; Feedback Indicators · Loading</p>
      <h1>Loading Bubbles and Skeleton</h1>
      <p className="lede">The shared three-dot loader (now used by Button and AI Tag) and the content placeholder. Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Documentation</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal base components in the middle, the published component sets on the right. "Animated" cells move (static under reduced motion).</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark mode. Inverse rows sit on a strong fill.</p>

      <h3>Loading Bubbles</h3>
      <p className="summary">45 instances · Size × 3 · Colour × 5 · Phase × 3 · defaults: Standard, Neutral, animated (starts at Phase 1)</p>
      <p className="note">Rows ordered by size, then colour, then phase. Dots are listed slot 1 / 2 / 3.</p>
      <Table head={['Size', 'Colour', 'Phase', 'Dots']} rows={LOADING_BUBBLES_SIZES.flatMap((z) => LOADING_BUBBLES_COLORS.flatMap((c) =>
        LOADING_BUBBLES_PHASES.map((p) => [bub(z, c, p), cap(z), cap(c), `Phase ${p}`, dotsText(z, p)])))} />

      <h3>Skeleton</h3>
      <p className="summary">5 instances · Shape × 3 · Text size × 3 · default: Rectangle</p>
      <Table head={['Shape', 'Text size', 'Size', 'Corners']} rows={[
        [<Skeleton />, 'Rectangle', '—', '80 × 40px', '4px'],
        [<Skeleton shape="circle" />, 'Circle', '—', '24 × 24px', 'Round'],
        ...SKELETON_TEXT_SIZES.map((z) => [
          <span style={{ display: 'block', width: 'var(--size-1000)' }}><Skeleton shape="text" size={z} /></span>,
          'Text', `${z.toUpperCase()} (${{ sm: 12, md: 14, lg: 16 }[z]}px)`, `100% × ${{ sm: 12, md: 14, lg: 16 }[z]}px`, 'Round']),
      ]} />

      <h3>In context</h3>
      <p className="note">Loading Bubbles inside Button (every type, Loading state) and AI Tag; Skeletons standing in for a profile row.</p>
      {both(
        <div style={{ display: 'grid', gap: 'var(--space-stack-md)', font: 'var(--text-style-text-md-font)', color: 'var(--color-text-default)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-inline-sm)', flexWrap: 'wrap', alignItems: 'center' }}>
            <Button loading>Save</Button>
            <Button loading variant="secondary-prominent">Save</Button>
            <Button loading variant="tertiary-subtle">Save</Button>
            <Button loading destructive variant="secondary-prominent">Delete</Button>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-inline-sm)', flexWrap: 'wrap', alignItems: 'center' }}>
            <Button loading size="compact">Save</Button>
            <Button loading size="ultra-compact" variant="secondary-subtle">Save</Button>
            <AiTag type="loading">Category</AiTag>
          </div>
          <div aria-busy="true" style={{ display: 'flex', gap: 'var(--space-inline-md)', alignItems: 'center', minWidth: '30ch' }}>
            <Skeleton shape="circle" width="var(--size-700)" />
            <div style={{ flex: 1, display: 'grid', gap: 'var(--space-stack-xs)' }}>
              <Skeleton shape="text" size="md" width="50%" />
              <Skeleton shape="text" size="sm" />
            </div>
          </div>
        </div>,
      )}
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: [
        md('src/components/LoadingBubbles/README.md', 'Loading Bubbles', 'doc-loading-bubbles'),
        md('src/components/Skeleton/README.md', 'Skeleton', 'doc-skeleton'),
      ].join('\n') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ButtonContent/ButtonContent.css', 'src/components/LoadingBubbles/LoadingBubbles.css', 'src/components/Skeleton/Skeleton.css',
  'src/components/Button/Button.css', 'src/internal/IconAction/IconAction.css', 'src/components/AiTag/AiTag.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Loading Bubbles and Skeleton</title>
<meta name="claude:search" content="Design system review page for the Loading Bubbles (three-dot loader) and Skeleton components. Shows the component sets in light and dark mode, variants tables with live rendered instances, the loader inside Button and AI Tag, and the full component documentation. A UI component spec sheet, like a Figma component page or Storybook docs.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${pageCss}
.doc-title { font: var(--text-style-titling-title-lg-font); margin-top: var(--space-stack-xl); }
</style>
<main>${body}</main>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/loading.html'), html);
console.log('docs/loading.html', (html.length / 1024).toFixed(0) + 'KB');
