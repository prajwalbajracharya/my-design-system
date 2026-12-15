/**
 * Builds the review page for Counter, Risk Indicator, Avatar and Avatar Group: docs/counter-risk-avatar.html.
 * Same approach as the other review pages: real components rendered to static HTML, token + component CSS inlined,
 * READMEs rendered. Run: npm run build-docs:avatars
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Counter, COUNTER_SEMANTICS, COUNTER_VARIANTS } from '../src/components/Counter/Counter';
import { RiskIndicator, RISK_LEVELS, RISK_SIZES, RISK_VARIANTS, type RiskLevel } from '../src/components/RiskIndicator/RiskIndicator';
import { Avatar, AVATAR_SIZES, AVATAR_PX } from '../src/components/Avatar/Avatar';
import { AvatarGroup, AVATAR_GROUP_SIZES } from '../src/components/AvatarGroup/AvatarGroup';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const up = (s: string) => s.toUpperCase();
const RISK: Record<RiskLevel, string> = { high: 'High', moderate: 'Moderate', low: 'Low', na: 'N/A' };
const LETTER: Record<RiskLevel, string> = { high: 'H', moderate: 'M', low: 'L', na: 'NA' };
const USAGE: Record<string, string> = {
  xs: 'Charts, reporting', sm: 'Dense tables', md: 'Tables', lg: 'Side sheet, popover',
  xl: 'Modals', '2xl': 'Mini profile', '3xl': 'Profile settings', '4xl': 'Large profile header',
};
const three = [{ name: 'Ana Bell' }, { name: 'Ben Okafor' }, { name: 'Chen Li' }];
const five = [...three, { name: 'Dana Ruiz' }, { name: 'Eli Stone' }];

function CounterGrid() {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${COUNTER_SEMANTICS.length}, max-content)` }}>
      <span />
      {COUNTER_SEMANTICS.map((s) => <span key={s} className="set__col">{cap(s)}</span>)}
      {COUNTER_VARIANTS.map((v) => (
        <Fragment key={v}>
          <span className="set__row">{cap(v)}</span>
          {COUNTER_SEMANTICS.map((s) => <span key={s} className="set__cell"><Counter count={2} variant={v} semantic={s} /></span>)}
        </Fragment>
      ))}
    </div>
  );
}

function RiskGrid() {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${RISK_LEVELS.length}, max-content)` }}>
      <span />
      {RISK_LEVELS.map((r) => <span key={r} className="set__col">{RISK[r]}</span>)}
      {RISK_SIZES.flatMap((z) => RISK_VARIANTS.map((v) => (
        <Fragment key={z + v}>
          <span className="set__row">{up(z)} · {cap(v)}</span>
          {RISK_LEVELS.map((r) => <span key={r} className="set__cell"><RiskIndicator risk={r} variant={v} size={z} /></span>)}
        </Fragment>
      )))}
    </div>
  );
}

function AvatarRow() {
  return (
    <div className="set" style={{ gridTemplateColumns: `repeat(${AVATAR_SIZES.length}, max-content)`, alignItems: 'start' }}>
      {AVATAR_SIZES.map((s) => <span key={s} className="set__col">{up(s)} · {AVATAR_PX[s]}</span>)}
      {AVATAR_SIZES.map((s) => <span key={s + 'x'} className="set__cell" style={{ alignItems: 'flex-start' }}><Avatar name="Ana Bell" size={s} /></span>)}
    </div>
  );
}

function GroupGrid() {
  return (
    <div className="set" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)' }}>
      <span /><span className="set__col">Overflow: False</span><span className="set__col">Overflow: True</span>
      {AVATAR_GROUP_SIZES.map((s) => (
        <Fragment key={s}>
          <span className="set__row">{up(s)}</span>
          <span className="set__cell"><AvatarGroup people={three} size={s} /></span>
          <span className="set__cell"><AvatarGroup people={five} size={s} /></span>
        </Fragment>
      ))}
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
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'} · Status &amp; Feedback Indicators</div>
      <Row name="Counter" desc="How many items something holds: list icon plus a number." base={none}
        sub="Type as rows, Semantic as columns." set={<CounterGrid />} />
      <Row name="Risk Indicator" desc="A risk level as a letter in a circle." base={none}
        sub="Size and Type as rows, Risk as columns." set={<RiskGrid />} />
      <div className="canvas__mode">Avatars</div>
      <Row name="Avatar" desc="A person as initials in a circle, XS to 4XL." base={none}
        sub="Sizes as columns." set={<AvatarRow />} />
      <Row name="Avatar Group" desc="Overlapping avatars with a +N chip." base={<p className="panel__sub">Uses the public Avatar (SM, MD, LG). No hidden parts.</p>}
        sub="Size as rows, Overflow as columns." set={<GroupGrid />} />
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
      <p className="eyebrow">Status &amp; Feedback Indicators · Avatars</p>
      <h1>Counter, Risk Indicator, Avatar, Avatar Group</h1>
      <p className="lede">Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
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
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark mode.</p>

      <h3>Counter</h3>
      <p className="summary">10 instances · Type × 2 · Semantic × 5 · default: Subtle, Neutral</p>
      <Table head={['Type', 'Semantic', 'Icon', 'Value']} rows={COUNTER_VARIANTS.flatMap((v) => COUNTER_SEMANTICS.map((s) => [
        <Counter count={2} variant={v} semantic={s} />, cap(v), cap(s), 'List', '2']))} />

      <h3>Risk Indicator</h3>
      <p className="summary">40 instances · Size × 5 · Type × 2 · Risk × 4 · default: Subtle, MD</p>
      <p className="note">Rows ordered by size, then type, then risk.</p>
      <Table head={['Size', 'Type', 'Risk', 'Letter']} rows={RISK_SIZES.flatMap((z) => RISK_VARIANTS.flatMap((v) => RISK_LEVELS.map((r) => [
        <RiskIndicator risk={r} variant={v} size={z} />, up(z), cap(v), RISK[r], LETTER[r]])))} />

      <h3>Avatar</h3>
      <p className="summary">8 instances · Size × 8 · default: MD</p>
      <Table head={['Size', 'px', 'Initials', 'Usage']} rows={AVATAR_SIZES.map((s) => [
        <Avatar name="Ana Bell" size={s} />, up(s), `${AVATAR_PX[s]}×${AVATAR_PX[s]}`, s === 'xs' ? 'A (1 letter)' : 'AB', USAGE[s]])} />

      <h3>Avatar Group</h3>
      <p className="summary">6 instances · Size × 3 · Overflow × 2 (derived from the number of people) · default: MD, Overflow False</p>
      <Table head={['Size', 'Overflow', 'Avatars shown', 'Overlap']} rows={AVATAR_GROUP_SIZES.flatMap((s) => [
        [<AvatarGroup people={three} size={s} />, up(s), 'No', '3', s === 'lg' ? '−6px' : '−4px'],
        [<AvatarGroup people={five} size={s} />, up(s), 'Yes', '2 + "+3"', s === 'lg' ? '−6px' : '−4px'],
      ])} />

      <h3>In context</h3>
      {both(
        <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', minWidth: '40ch', font: 'var(--text-style-text-md-font)', color: 'var(--color-text-default)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-sm)' }}><span>Open findings</span><Counter count={14} semantic="critical" variant="prominent" label={(n) => `${n} open findings`} /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-sm)' }}><span>Completed</span><Counter count={3} semantic="success" label={(n) => `${n} completed`} /></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-inline-md)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-sm)' }}><Avatar name="Ana Bell" size="sm" decorative />Ana Bell</span>
            <RiskIndicator risk="high" size="lg" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-inline-md)' }}>
            <span>Q3 audit · reviewers</span><AvatarGroup people={five} size="sm" label="Reviewers" />
          </div>
        </div>,
      )}
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: [
        md('src/components/Counter/README.md', 'Counter', 'doc-counter'),
        md('src/components/RiskIndicator/README.md', 'Risk Indicator', 'doc-risk-indicator'),
        md('src/components/Avatar/README.md', 'Avatar', 'doc-avatar'),
        md('src/components/AvatarGroup/README.md', 'Avatar Group', 'doc-avatar-group'),
      ].join('\n') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/components/Counter/Counter.css', 'src/components/RiskIndicator/RiskIndicator.css',
  'src/components/Avatar/Avatar.css', 'src/components/AvatarGroup/AvatarGroup.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Counter, Risk Indicator, Avatar, Avatar Group</title>
<meta name="claude:search" content="Design system review page for the Counter, Risk Indicator, Avatar and Avatar Group components. Shows the component sets in light and dark mode, variants tables with live rendered instances, and the full component documentation. A UI component spec sheet, like a Figma component page or Storybook docs.">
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
writeFileSync(resolve(root, 'docs/counter-risk-avatar.html'), html);
console.log('docs/counter-risk-avatar.html', (html.length / 1024).toFixed(0) + 'KB');
