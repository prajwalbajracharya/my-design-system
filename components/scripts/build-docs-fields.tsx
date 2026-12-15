/**
 * Builds the review page for Search, Text Input and Textarea: docs/text-fields.html.
 * Same approach as the other review pages: real components rendered to static HTML, token + component CSS inlined,
 * READMEs rendered. Run: npm run build-docs:fields
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Search, type SearchProps } from '../src/components/Search/Search';
import { TextInput, type TextInputProps } from '../src/components/TextInput/TextInput';
import { Textarea, type TextareaProps } from '../src/components/Textarea/Textarea';
import { FormField } from '../src/internal/FormField/FormField';
import { MailIcon } from '../src/icons/MailIcon';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const HELPER = 'This is helper text that should not exceed two lines.';
const EMAIL = 'name@example.com';
const NAME = 'Michael Fox';
const LONG = 'This is a text area that can span multiple lines and expand if needed';
const yn = (b: unknown) => (b ? 'Yes' : 'No');
const W_INPUT = 'calc(var(--size-1100) * 2 - var(--size-100))'; // 280px, as in Figma (preview width only)
const W_AREA = 'calc(var(--size-1100) * 2 + var(--size-800) + var(--size-50))'; // 340px, as in Figma (preview width only)

type SRow = { state: string; p: Partial<SearchProps> };
const SEARCH_ROWS: SRow[] = [
  { state: 'Enabled', p: {} },
  { state: 'Hover', p: { 'data-force-state': 'hover' } },
  { state: 'Focused', p: { 'data-force-state': 'focused' } },
  { state: 'Typing', p: { 'data-force-state': 'focused', defaultValue: NAME } },
  { state: 'Loading + Focused', p: { 'data-force-state': 'focused', defaultValue: NAME, loading: true } },
  { state: 'Loading + Not Focused', p: { defaultValue: NAME, loading: true } },
  { state: 'Applied', p: { defaultValue: NAME } },
  { state: 'Disabled', p: { disabled: true } },
];
type FRow<P> = { state: string; p: Partial<P> };
const fieldRows = <P extends { defaultValue?: unknown }>(value: string, hover: string): FRow<P>[] => [
  { state: 'Enabled', p: {} },
  { state: hover, p: { 'data-force-state': 'hover' } as Partial<P> },
  { state: 'Focused', p: { 'data-force-state': 'focused' } as Partial<P> },
  { state: 'Typing', p: { 'data-force-state': 'focused', defaultValue: value } as Partial<P> },
  { state: 'Applied', p: { defaultValue: value } as Partial<P> },
  { state: 'Disabled', p: { disabled: true } as Partial<P> },
  { state: 'Error', p: { error: true } as Partial<P> },
  { state: 'Applied + Error', p: { error: true, defaultValue: value } as Partial<P> },
];
const TI_ROWS = fieldRows<TextInputProps>(EMAIL, 'Hovered');
const TA_ROWS = fieldRows<TextareaProps>(LONG, 'Hover');

const search = (compact: boolean, p: Partial<SearchProps>) => (
  <div style={{ width: W_INPUT }}><Search compact={compact} {...p} /></div>
);
const ti = (compact: boolean, p: Partial<TextInputProps>) => (
  <div style={{ width: W_INPUT }}>
    <TextInput compact={compact} label="Label" required info="More about this field" helperText={HELPER} placeholder={EMAIL} leadingIcon={<MailIcon />} {...p} />
  </div>
);
const ta = (p: Partial<TextareaProps>) => (
  <div style={{ width: W_AREA }}>
    <Textarea label="Label" required info="More about this field" helperText={HELPER} placeholder="Placeholder" {...p} />
  </div>
);

function SetGrid({ cols, rows }: { cols: string[]; rows: { state: string; cells: ReactNode[] }[] }) {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${cols.length}, max-content)`, alignItems: 'start' }}>
      <span />
      {cols.map((c) => <span key={c} className="set__col">{c}</span>)}
      {rows.map((r) => (
        <Fragment key={r.state}>
          <span className="set__row">{r.state}</span>
          {r.cells.map((c, i) => <span key={i} className="set__cell" style={{ justifyContent: 'start' }}>{c}</span>)}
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

const baseBox = (
  <div style={{ display: 'grid', gap: 'var(--space-stack-md)', width: W_INPUT }}>
    <p className="panel__sub">.field-box (bordered surface, all states)</p>
    <div className="ds-field-box"><input className="ds-field-box__input" placeholder="Field box" aria-label="Field box" /></div>
    <div className="ds-field-box ds-field-box--compact" data-field-state="focused"><input className="ds-field-box__input" placeholder="Compact, focused" aria-label="Compact" /></div>
  </div>
);
const baseChrome = (
  <div style={{ display: 'grid', gap: 'var(--space-stack-md)', width: W_INPUT }}>
    <p className="panel__sub">.form-field (label, asterisk, info, helper / error)</p>
    <FormField label="Label" required info="Info text" helperText={HELPER}>
      {(a) => <div className="ds-field-box" style={{ borderStyle: 'dashed' }}><input {...a} className="ds-field-box__input" placeholder="control slot" /></div>}
    </FormField>
    <FormField label="Label" required error="Error message replaces the helper text.">
      {(a) => <div className="ds-field-box ds-field-box--error"><input {...a} className="ds-field-box__input" /></div>}
    </FormField>
  </div>
);

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'} · Inputs &amp; Forms · Text fields</div>
      <Row name="Search" desc="Field to find content: search icon, clear X once there is a value, arrow to submit."
        base={baseBox} sub="States as rows, Compact True / False as columns."
        set={<SetGrid cols={['Compact: True', 'Compact: False']} rows={SEARCH_ROWS.map((r) => ({ state: r.state, cells: [search(true, r.p), search(false, r.p)] }))} />} />
      <Row name="Text Input" desc="Single-line entry with label, info, leading icon and helper text."
        base={baseChrome} sub="States as rows, Compact True / False as columns."
        set={<SetGrid cols={['Compact: True', 'Compact: False']} rows={TI_ROWS.map((r) => ({ state: r.state, cells: [ti(true, r.p), ti(false, r.p)] }))} />} />
      <Row name="Textarea" desc="Multi-line entry with the same chrome; grows with the resize handle."
        base={<p className="panel__sub">Shares .form-field and .field-box (left).</p>} sub="States as rows."
        set={<SetGrid cols={['Default']} rows={TA_ROWS.map((r) => ({ state: r.state, cells: [ta(r.p)] }))} />} />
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

const searchCells = (p: Partial<SearchProps>) => {
  const v = p.defaultValue ? String(p.defaultValue) : '';
  return [
    v ? `"${v}"` : 'Placeholder "Search"',
    p.loading ? 'Loading Bubbles' : 'Search icon',
    yn(v && !p.disabled),
    v && !p.loading && !p.disabled ? 'Active' : 'Inactive',
  ];
};
const fieldCells = (p: Partial<TextInputProps | TextareaProps>, text: string) => [
  p.defaultValue ? `"${text.length > 24 ? text.slice(0, 24) + '…' : text}"` : 'Placeholder',
  'Yes',
  yn(p.error),
];

const md = (p: string, title: string, id: string) =>
  `<div id="${id}">` + (marked.parse(read(p).replace(new RegExp(`^# ${title}\\n`), `<h2 class="doc-title">${title}</h2>\n`), { async: false }) as string) + '</div>';

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Inputs &amp; Forms · Text fields</p>
      <h1>Search, Text Input and Textarea</h1>
      <p className="lede">Three text fields built in React from one screenshot, using design tokens only. They share an internal field box and (Text Input, Textarea) an internal label/helper wrapper. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc">Documentation</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal base components in the middle, the published component sets on the right. Hover and Focused are forced for display; the fields are live, so you can type in them.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <p className="note">Each row is one variant. The Instance column renders the real component in light and dark mode. Rows ordered by Compact, then state as in Figma.</p>

      <h3>Search</h3>
      <p className="summary">16 instances · Compact × 2 · State × 8 · default: Compact False, Enabled, submit arrow shown</p>
      <Table head={['Compact', 'State', 'Value', 'Leading', 'Clear X', 'Submit arrow']}
        rows={[true, false].flatMap((c) => SEARCH_ROWS.map((r) => [search(c, r.p), c ? 'True' : 'False', r.state, ...searchCells(r.p)]))} />

      <h3>Text Input</h3>
      <p className="summary">16 instances · Compact × 2 · State × 8 · default: Compact False, Enabled</p>
      <p className="note">Every instance: Label "Label", Required Yes, Info icon Yes, Leading icon Mail, Helper text Yes.</p>
      <Table head={['Compact', 'State', 'Value', 'Helper text', 'Error']}
        rows={[true, false].flatMap((c) => TI_ROWS.map((r) => [ti(c, r.p), c ? 'True' : 'False', r.state, ...fieldCells(r.p, EMAIL)]))} />

      <h3>Textarea</h3>
      <p className="summary">8 instances · State × 8 · no Compact property · default: Enabled</p>
      <p className="note">Every instance: Label "Label", Required Yes, Info icon Yes, Helper text Yes, resize handle Yes.</p>
      <Table head={['State', 'Value', 'Helper text', 'Error']}
        rows={TA_ROWS.map((r) => [ta(r.p), r.state, ...fieldCells(r.p, LONG)])} />

      <h3>Supporting component · .field-box</h3>
      <p className="summary">Internal · the bordered surface with Enabled, Hover, Focused, Error and Disabled styling · used by all three</p>
      <Table head={['State']} rows={[
        [<div style={{ width: W_INPUT }} className="ds-field-box"><input className="ds-field-box__input" placeholder="Enabled" aria-label="Enabled" /></div>, 'Enabled'],
        [<div style={{ width: W_INPUT }} className="ds-field-box" data-field-state="focused"><input className="ds-field-box__input" placeholder="Focused" aria-label="Focused" /></div>, 'Focused'],
        [<div style={{ width: W_INPUT }} className="ds-field-box ds-field-box--error" data-field-state="focused"><input className="ds-field-box__input" placeholder="Error + Focused [guess]" aria-label="Error focused" /></div>, 'Error + Focused (guess)'],
      ]} />

      <h3>Supporting component · .form-field</h3>
      <p className="summary">Internal · label with required asterisk and info button, control slot, helper text / error message · used by Text Input and Textarea</p>

      <h3>Supporting component · .icon-action, Loading Bubbles</h3>
      <p className="summary">Existing parts reused by Search: the clear X is the internal 20px icon action; loading shows Loading Bubbles (Ultra Compact, Neutral).</p>
    </section>
    <section id="doc" className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: [
        md('src/components/Search/README.md', 'Search', 'doc-search'),
        md('src/components/TextInput/README.md', 'Text Input', 'doc-text-input'),
        md('src/components/Textarea/README.md', 'Textarea', 'doc-textarea'),
      ].join('\n') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/FieldBox/FieldBox.css', 'src/internal/FormField/FormField.css', 'src/internal/IconAction/IconAction.css',
  'src/components/LoadingBubbles/LoadingBubbles.css', 'src/components/Search/Search.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Search, Text Input and Textarea</title>
<meta name="claude:search" content="Design system review page for the Search, Text Input and Textarea form field components. Shows the component sets in light and dark mode, variants tables with live rendered instances, and the full component documentation. A UI component spec sheet, like a Figma component page or Storybook docs.">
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
writeFileSync(resolve(root, 'docs/text-fields.html'), html);
console.log('docs/text-fields.html', (html.length / 1024).toFixed(0) + 'KB');
