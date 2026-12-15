/**
 * Builds the review page for Input Chip, AI Tag, Tag, Status Indicator and Priority Indicator: docs/tags-and-indicators.html.
 * Same approach as the other review pages: real components rendered to static HTML, token + component CSS inlined,
 * READMEs rendered. Run: npm run build-docs:tags
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { InputChip } from '../src/components/InputChip/InputChip';
import { Tag } from '../src/components/Tag/Tag';
import { AiTag, type AiTagType } from '../src/components/AiTag/AiTag';
import { StatusIndicator, STATUS_SEMANTICS, type StatusSemantic, type StatusSize, type StatusType } from '../src/components/StatusIndicator/StatusIndicator';
import { PriorityIndicator, PRIORITY_LEVELS } from '../src/components/PriorityIndicator/PriorityIndicator';
import { IconAction } from '../src/internal/IconAction/IconAction';
import { LoadingBubbles } from '../src/components/LoadingBubbles/LoadingBubbles';
import { CloseIcon } from '../src/icons/CloseIcon';
import { CheckCircleIcon } from '../src/icons/CheckCircleIcon';
import { CloseCircleIcon } from '../src/icons/CloseCircleIcon';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const noop = () => {};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const CHIP_STATES = ['enabled', 'hover', 'pressed', 'focused'] as const;
const TAG_STATES = ['enabled', 'hover', 'pressed', 'focused', 'disabled'] as const;
const AI_TYPES: AiTagType[] = ['suggested', 'choice', 'loading'];
const SEM: Record<StatusSemantic, string> = { success: 'Success', warning: 'Warning', danger: 'Danger', 'in-progress': 'In Progress', neutral: 'Neutral' };
const S_ROWS: [StatusType, StatusSize, boolean][] = [
  ['dot', 'standard', false], ['dot', 'compact', false], ['dot', 'compact', true],
  ['icon', 'standard', false], ['icon', 'compact', false], ['icon', 'compact', true],
];
const rowLabel = (t: StatusType, z: StatusSize, bg: boolean) => `${cap(t)} · ${cap(z)} / ${bg ? 'has bg' : 'no bg'}`;
const force = (s: string) => (['hover', 'pressed', 'focused'].includes(s) ? s : undefined);

const chip = (s: string) => <InputChip data-force-state={force(s)} onRemove={noop}>Label</InputChip>;
const tag = (s: string) => <Tag data-force-state={force(s)} disabled={s === 'disabled'} onRemove={noop}>Label</Tag>;
const ai = (t: AiTagType) => <AiTag type={t} onAccept={noop} onDismiss={noop}>Label</AiTag>;
const status = (s: StatusSemantic, t: StatusType, z: StatusSize, bg: boolean) => (
  <StatusIndicator semantic={s} type={t} size={z} background={bg}>Label</StatusIndicator>
);

function Cols({ cols, cell }: { cols: readonly string[]; cell: (c: string) => ReactNode }) {
  return (
    <div className="set" style={{ gridTemplateColumns: `repeat(${cols.length}, max-content)` }}>
      {cols.map((c) => <span key={c} className="set__col">{cap(c)}</span>)}
      {cols.map((c) => <span key={c + 'x'} className="set__cell">{cell(c)}</span>)}
    </div>
  );
}

function StatusGrid() {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${STATUS_SEMANTICS.length}, max-content)` }}>
      <span />
      {STATUS_SEMANTICS.map((s) => <span key={s} className="set__col">{SEM[s]}</span>)}
      {S_ROWS.map(([t, z, bg]) => (
        <Fragment key={t + z + bg}>
          <span className="set__row">{rowLabel(t, z, bg)}</span>
          {STATUS_SEMANTICS.map((s) => <span key={s} className="set__cell">{status(s, t, z, bg)}</span>)}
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

function IconActionBase({ md = false }: { md?: boolean }) {
  return (
    <>
      <p className="panel__sub">.icon-action ({md ? '20px' : '16px'}, solid fills): round icon-only button. Hover, pressed and focus live here only.</p>
      <div className="set" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        {CHIP_STATES.map((s) => (
          <span key={s} className="base-cell">
            <IconAction label="Remove" size={md ? 'md' : 'sm'} surface="solid" data-force-state={force(s)}
              icon={md ? <CheckCircleIcon /> : <CloseIcon />} />
            <span>{cap(s)}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'} · Tags &amp; Chips</div>
      <Row name="Input Chip" desc="A value entered into or picked for a field, removable with the X." base={<IconActionBase />}
        sub="States as columns (they live on the X)." set={<Cols cols={CHIP_STATES} cell={chip} />} />
      <Row name="AI Tag" desc="A tag proposed by AI: suggested, accept/dismiss choice, or loading." sub="Types as columns."
        base={<>
          <IconActionBase md />
          <p className="panel__sub">.loader (AI colour) and AI divider:</p>
          <div className="set" style={{ gridTemplateColumns: 'repeat(2, max-content)' }}>
            <span className="base-cell"><LoadingBubbles decorative size="ultra-compact" color="ai" /><span>Loader</span></span>
            <span className="base-cell"><span style={{ width: 'var(--border-width-standard)', height: 'var(--size-200)', background: 'var(--component-color-border-divider-ai)' }} /><span>Divider</span></span>
          </div>
        </>}
        set={<Cols cols={AI_TYPES} cell={(t) => ai(t as AiTagType)} />} />
      <Row name="Tag" desc="A removable keyword or category, rectangular with a border." base={none}
        sub="States as columns (they apply to the whole tag)." set={<Cols cols={TAG_STATES} cell={tag} />} />
      <div className="canvas__mode">Status &amp; Feedback Indicators</div>
      <Row name="Status Indicator" desc="The state of an item as a coloured dot or icon plus a label." base={none}
        sub="Semantics as columns; Type, Size and background as rows." set={<StatusGrid />} />
      <Row name="Priority Indicator" desc="Priority as a coloured chevron plus a word." base={none} sub="One column."
        set={<div className="set" style={{ gridTemplateColumns: 'max-content' }}>{PRIORITY_LEVELS.map((p) => <span key={p} className="set__cell" style={{ justifyContent: 'flex-start' }}><PriorityIndicator priority={p} /></span>)}</div>} />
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
      <p className="eyebrow">Tags &amp; Chips · Status &amp; Feedback Indicators</p>
      <h1>Tags, chips and indicators</h1>
      <p className="lede">Input Chip, AI Tag, Tag, Status Indicator and Priority Indicator. Built in React from one screenshot, using design tokens only. Guesses are marked in the documentation.</p>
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

      <h3>Input Chip</h3>
      <p className="summary">4 instances · State × 4 · default: Enabled, tag icon shown</p>
      <Table head={['State', 'Has icon', 'Label', 'Remove (X)']} rows={CHIP_STATES.map((s) => [chip(s), cap(s), 'Yes', 'Label', s === 'enabled' ? 'Visible' : `Visible · ${cap(s)}`])} />

      <h3>AI Tag</h3>
      <p className="summary">3 instances · Type × 3 · default: Suggested · button states shown on Choice (the tag itself has none)</p>
      <Table head={['Type', 'Has icon', 'Label', 'Trailing']} rows={[
        [ai('suggested'), 'Suggested', 'Yes', 'Label', 'AI sparkle'],
        [ai('choice'), 'Choice', 'Yes', 'Label', 'Divider · Accept (check) · Dismiss (X)'],
        ...(['hover', 'pressed', 'focused'] as const).map((st) => [
          <AiTag type="choice" data-force-state={st} onAccept={noop} onDismiss={noop}>Label</AiTag>, `Choice · buttons ${cap(st)}`, 'Yes', 'Label', `${cap(st)} on check and cross (tag unchanged)`]),
        [ai('loading'), 'Loading', 'Yes', 'Label', 'Divider · Loader (3 dots, animated)'],
      ]} />

      <h3>Tag</h3>
      <p className="summary">5 instances · State × 5 · default: Enabled</p>
      <Table head={['State', 'Label', 'Remove (X)']} rows={TAG_STATES.map((s) => [tag(s), cap(s), 'Label', s === 'disabled' ? 'Visible · Disabled' : 'Visible'])} />

      <h3>Status Indicator</h3>
      <p className="summary">30 instances · Type × 2 · Size/background × 3 · Semantic × 5 · defaults: Dot, Standard, no bg, Neutral</p>
      <p className="note">Rows ordered by type, then size/background, then semantic.</p>
      <Table head={['Type', 'Size', 'Has bg', 'Semantic', 'Label']} rows={S_ROWS.flatMap(([t, z, bg]) => STATUS_SEMANTICS.map((s) => [status(s, t, z, bg), cap(t), cap(z), bg ? 'Yes' : 'No', SEM[s], 'Label']))} />

      <h3>Priority Indicator</h3>
      <p className="summary">3 instances · Priority × 3</p>
      <Table head={['Priority', 'Icon', 'Label']} rows={[
        [<PriorityIndicator priority="high" />, 'High', 'Double chevron up', 'High'],
        [<PriorityIndicator priority="medium" />, 'Medium', 'Chevron up', 'Medium'],
        [<PriorityIndicator priority="low" />, 'Low', 'Chevron down', 'Low'],
      ]} />

      <h3>Supporting component · .icon-action</h3>
      <p className="note">Internal round icon-only button used by Input Chip (16px) and AI Tag Choice (20px), both with solid fills. The only part of either component that reacts to hover, press and focus. Not published.</p>
      <Table head={['Size', 'Surface', 'State']} rows={(['sm', 'md'] as const).flatMap((z) => CHIP_STATES.map((s) => [
        <IconAction label="x" size={z} surface="solid" data-force-state={force(s)} icon={z === 'md' ? <CloseCircleIcon /> : <CloseIcon />} />,
        z === 'sm' ? '16px' : '20px', 'Solid', cap(s)]))} />

      <h3>In context</h3>
      {both(
        <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', minWidth: '36ch', font: 'var(--text-style-text-md-font)', color: 'var(--color-text-default)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-inline-xs)', flexWrap: 'wrap' }}><InputChip onRemove={noop}>Ana Silva</InputChip><InputChip onRemove={noop}>Ben Okafor</InputChip></div>
          <div style={{ display: 'flex', gap: 'var(--space-inline-xs)', flexWrap: 'wrap' }}><Tag onRemove={noop}>Design</Tag><Tag onRemove={noop}>Research</Tag><AiTag>Accessibility</AiTag></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-inline-md)' }}><span>Nightly build</span><StatusIndicator semantic="success" type="icon">Passed</StatusIndicator></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-inline-md)' }}><span>Data sync</span><StatusIndicator semantic="in-progress" size="compact" background>Syncing</StatusIndicator></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-inline-md)' }}><span>Login fails on Safari</span><PriorityIndicator priority="high" /></div>
        </div>,
      )}
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: [
        md('src/components/InputChip/README.md', 'Input Chip', 'doc-input-chip'),
        md('src/components/AiTag/README.md', 'AI Tag', 'doc-ai-tag'),
        md('src/components/Tag/README.md', 'Tag', 'doc-tag'),
        md('src/components/StatusIndicator/README.md', 'Status Indicator', 'doc-status-indicator'),
        md('src/components/PriorityIndicator/README.md', 'Priority Indicator', 'doc-priority-indicator'),
      ].join('\n') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ButtonContent/ButtonContent.css', 'src/components/LoadingBubbles/LoadingBubbles.css', 'src/internal/IconAction/IconAction.css',
  'src/components/InputChip/InputChip.css', 'src/components/AiTag/AiTag.css', 'src/components/Tag/Tag.css',
  'src/components/StatusIndicator/StatusIndicator.css', 'src/components/PriorityIndicator/PriorityIndicator.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tags, chips and indicators</title>
<meta name="claude:search" content="Design system review page for the Input Chip, AI Tag, Tag, Status Indicator and Priority Indicator components. Shows the component sets in light and dark mode, variants tables with live rendered instances, and the full component documentation. A UI component spec sheet, like a Figma component page or Storybook docs.">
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
writeFileSync(resolve(root, 'docs/tags-and-indicators.html'), html);
console.log('docs/tags-and-indicators.html', (html.length / 1024).toFixed(0) + 'KB');
