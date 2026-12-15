/**
 * Builds the review page for Badge and Icon Badge: docs/badge.html.
 * Same approach as the other review pages: real components rendered to static HTML, token + component CSS inlined,
 * both READMEs rendered. Run: npm run build-docs:badge
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Badge, type BadgeSize } from '../src/components/Badge/Badge';
import { IconBadge, type IconBadgeSize } from '../src/components/IconBadge/IconBadge';
import { BADGE_SEMANTICS, type BadgeSemantic } from '../src/internal/BadgeTone/badgeTone';
import { StarIcon } from '../src/icons/StarIcon';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const SEM: Record<BadgeSemantic, string> = {
  positive: 'Positive', critical: 'Critical', support: 'Support', core: 'Core',
  success: 'Success', warning: 'Warning', neutral: 'Neutral', ai: 'AI',
};
const B_SIZES: [BadgeSize, string][] = [['standard', 'Standard'], ['compact', 'Compact']];
const I_SIZES: [IconBadgeSize, string][] = [['standard', 'Standard'], ['compact', 'Compact'], ['ultra-compact', 'Ultra Compact']];

const badge = (s: BadgeSemantic, z: BadgeSize, icon = true) => (
  <Badge semantic={s} size={z} icon={icon ? <StarIcon /> : undefined}>Label</Badge>
);
const iconBadge = (s: BadgeSemantic, z: IconBadgeSize) => (
  <IconBadge semantic={s} size={z} icon={s === 'ai' ? undefined : <StarIcon />} label={SEM[s]} />
);

function SetGrid({ rows, cell }: { rows: [string, string][]; cell: (s: BadgeSemantic, r: string) => ReactNode }) {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${BADGE_SEMANTICS.length}, max-content)` }}>
      <span />
      {BADGE_SEMANTICS.map((s) => <span key={s} className="set__col">{SEM[s]}</span>)}
      {rows.map(([r, rl]) => (
        <Fragment key={r}>
          <span className="set__row">{rl}</span>
          {BADGE_SEMANTICS.map((s) => <span key={s} className="set__cell">{cell(s, r)}</span>)}
        </Fragment>
      ))}
    </div>
  );
}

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
        <p className="panel__sub">Semantics as columns, sizes as rows.</p>
        <div className="dashed">{set}</div>
        <footer className="panel__foot">Published • Main component and component sets</footer>
      </section>
    </div>
  );
}

function ToneBase() {
  return (
    <>
      <p className="panel__sub">.badge-tone: the tinted surface (fill, 1px border, text and icon colour) shared by Badge and Icon Badge. CSS only.</p>
      <div className="set" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        {BADGE_SEMANTICS.map((s) => (
          <span key={s} className="base-cell">
            <span className={`ds-tone ds-tone--${s}`} style={{ display: 'block', width: 'var(--size-550)', height: 'var(--size-200)', borderRadius: 'var(--corner-radius-200)' }} />
            <span>{SEM[s]}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <Row
        name="Badge"
        desc="Short status or category label. 8 semantics, 2 sizes, optional leading icon."
        base={<ToneBase />}
        set={<SetGrid rows={B_SIZES} cell={(s, r) => badge(s, r as BadgeSize)} />}
      />
      <Row
        name="Icon Badge"
        desc="Round badge holding one icon. 8 semantics, 3 sizes."
        base={<p className="panel__sub">Uses the same .badge-tone surface. AI uses the shared AiSparkleIcon.</p>}
        set={<SetGrid rows={I_SIZES} cell={(s, r) => iconBadge(s, r as IconBadgeSize)} />}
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

function BadgeTable() {
  const rows: ReactNode[] = [];
  for (const s of BADGE_SEMANTICS)
    for (const [z, zl] of B_SIZES)
      for (const icon of [true, false])
        rows.push(
          <tr key={`${s}${z}${icon}`}>
            <td>{both(badge(s, z, icon))}</td>
            <td>{SEM[s]}</td><td>{zl}</td><td>{icon ? 'Yes' : 'No'}</td>
            <td>{s === 'ai' ? 'Yes (always)' : 'No'}</td>
            <td>Label</td>
          </tr>,
        );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Semantic</th><th>Size</th><th>Has icon</th><th>AI sparkle</th><th>Label</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function IconBadgeTable() {
  const rows: ReactNode[] = [];
  for (const s of BADGE_SEMANTICS)
    for (const [z, zl] of I_SIZES)
      rows.push(
        <tr key={`${s}${z}`}>
          <td>{both(iconBadge(s, z))}</td>
          <td>{SEM[s]}</td><td>{zl}</td><td>{s === 'ai' ? 'AI sparkle (default)' : 'Star (placeholder)'}</td>
        </tr>,
      );
  return (
    <table className="vt">
      <thead><tr><th>Instance (light · dark)</th><th>Semantic</th><th>Size</th><th>Icon</th></tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

const md = (p: string, title: string) =>
  marked.parse(read(p).replace(new RegExp(`^# ${title}\\n`), `<h2 class="doc-title">${title}</h2>\n`), { async: false }) as string;

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Status &amp; Feedback Indicators</p>
      <h1>Badge and Icon Badge</h1>
      <p className="lede">Small, non-interactive labels that show status or category. Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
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
      <h3>Badge</h3>
      <p className="summary">32 instances · 8 semantics × 2 sizes × Has icon Yes/No · defaults: Neutral, Standard · AI always adds the trailing sparkle</p>
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark. Rows are ordered by semantic, then size, then icon.</p>
      <div className="scroll"><BadgeTable /></div>
      <h3>Icon Badge</h3>
      <p className="summary">24 instances · 8 semantics × 3 sizes · defaults: Neutral, Standard · AI shows the sparkle instead of a passed icon</p>
      <p className="note">Rows are ordered by semantic, then size.</p>
      <div className="scroll"><IconBadgeTable /></div>
      <h3>Supporting component · .badge-tone</h3>
      <p className="note">Internal CSS building block: one class per semantic sets fill, border, text and icon colour. Not published.</p>
      <table className="vt">
        <thead><tr><th>Instance (light · dark)</th><th>Semantic</th><th>Fill</th><th>Border</th><th>Text</th><th>Icon</th></tr></thead>
        <tbody>
          {BADGE_SEMANTICS.map((s) => {
            const role = s === 'positive' ? 'info' : s === 'warning' ? 'pending' : s;
            const plain = s === 'neutral' || s === 'ai';
            return (
              <tr key={s}>
                <td>{both(badge(s, 'standard', false))}</td>
                <td>{SEM[s]}</td>
                <td><code>{s === 'ai' ? 'gradient-ai-background-subtle' : `background-${role}-subtle`}</code></td>
                <td><code>{s === 'ai' ? 'gradient-ai-border-subtle' : `border-${role}-subtle`}</code></td>
                <td><code>{plain ? 'text-default' : `text-${role}`}</code></td>
                <td><code>{plain ? 'icon-default' : `icon-${role}`}</code></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h3>In context</h3>
      {both(
        <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', minWidth: '30ch', font: 'var(--text-style-text-md-font)', color: 'var(--color-text-default)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-inline-md)' }}><span>Invoice #1042</span><Badge semantic="success" size="compact">Paid</Badge></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-inline-md)' }}><span>Invoice #1043</span><Badge semantic="warning" size="compact">Overdue</Badge></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-inline-md)' }}><span>Summary</span><Badge semantic="ai" size="compact">AI generated</Badge></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-sm)' }}><IconBadge semantic="ai" size="ultra-compact" /><span>Written with AI</span></div>
        </div>,
      )}
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: md('src/components/Badge/README.md', 'Badge') }} />
      <div dangerouslySetInnerHTML={{ __html: md('src/components/IconBadge/README.md', 'Icon Badge') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = ['src/internal/BadgeTone/BadgeTone.css', 'src/components/Badge/Badge.css', 'src/components/IconBadge/IconBadge.css'].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Badge and Icon Badge</title>
<meta name="claude:search" content="Design system review page for the Badge and Icon Badge components. Shows the component sets in light and dark mode, a variants table with live rendered instances for every semantic and size, and the full component documentation. A UI component spec sheet, like a Figma component page or Storybook docs.">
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
writeFileSync(resolve(root, 'docs/badge.html'), html);
console.log('docs/badge.html', (html.length / 1024).toFixed(0) + 'KB');
