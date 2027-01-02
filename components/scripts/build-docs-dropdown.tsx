/**
 * Builds the review page for the Dropdown: docs/dropdown.html.
 * Same approach as the other review pages (real components rendered to static HTML, token + component CSS inlined,
 * README rendered), plus a small bundled client script for a live playground. Run: npm run build-docs:dropdown
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSync } from 'esbuild';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Dropdown, type DropdownOption } from '../src/components/Dropdown/Dropdown';
import { DropdownFooter } from '../src/components/Dropdown/DropdownFooter';
import { DropdownItem, type DropdownItemControl } from '../src/internal/DropdownItem/DropdownItem';
import { Search } from '../src/components/Search/Search';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const opts = (n: number): DropdownOption[] => Array.from({ length: n }, (_, i) => ({ value: `o${i + 1}`, label: `Option ${i + 1}` }));
const noop = () => {};
const common = { 'aria-label': 'Options', search: true, autoFocus: false } as const;

// ---- instances (Figma-named) ----
const single = () => <Dropdown {...common} type="single" options={opts(4)} defaultValue="o2" />;
const radio = () => <Dropdown {...common} type="radio" options={opts(5)} defaultValue="o2" onSaveAsDefault={noop} />;
const checkbox = () => <Dropdown {...common} type="checkbox" options={opts(6)} defaultValue={['o2', 'o4']} onSaveAsDefault={noop} />;
const empty = () => <Dropdown {...common} type="checkbox" options={opts(6)} defaultQuery="Michael Fox" onSaveAsDefault={noop} />;
const minWidth = () => <Dropdown {...common} type="single" options={opts(4)} defaultValue="o2" />;
const truncation = () => (
  <Dropdown {...common} type="single" defaultValue="b"
    options={[{ value: 'a', label: 'Option 1' }, { value: 'b', label: 'A very long option label that does not fit in the panel width' }, { value: 'c', label: 'Option 3' }, { value: 'd', label: 'Option 4' }]} />
);
const wider = () => <Dropdown {...common} type="checkbox" options={opts(6)} defaultValue={['o2', 'o4']} triggerWidth={380} onSaveAsDefault={noop} />;
const maxHeight = () => <Dropdown {...common} type="checkbox" options={opts(12)} defaultValue={['o2', 'o4']} onSaveAsDefault={noop} />;
const density0 = () => (
  <Dropdown {...common} search={false} type="checkbox" density="standard" defaultValue={['open']}
    options={[{ value: 'open', label: 'Open', description: 'Waiting for a reply', meta: '12' }, { value: 'pending', label: 'Pending', description: 'Assigned, not started', meta: '4' }, { value: 'closed', label: 'Closed', description: 'Resolved or cancelled', meta: '128' }]} />
);

// ---- list item grid ----
const STATES = ['Enabled', 'Hover', 'Pressed', 'Focused', 'Disabled'] as const;
type State = (typeof STATES)[number];
const force = { Enabled: undefined, Hover: 'hover', Pressed: 'pressed', Focused: 'focused', Disabled: undefined } as const;
const COLS: [string, DropdownItemControl, boolean][] = [
  ['Single · No', 'none', false], ['Single · Yes', 'none', true],
  ['Radio · No', 'radio', false], ['Radio · Yes', 'radio', true],
  ['Checkbox · No', 'checkbox', false], ['Checkbox · Yes', 'checkbox', true],
];
const item = (control: DropdownItemControl, selected: boolean, s: State) => (
  <div role="listbox" aria-label="Example" style={{ width: 180, background: 'var(--color-background-surface-default)' }}>
    <DropdownItem label="Option" control={control} selected={selected} forceState={force[s]} disabled={s === 'Disabled'} />
  </div>
);
function ItemGrid() {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${COLS.length}, max-content)` }}>
      <span />
      {COLS.map(([c]) => <span key={c} className="set__col">{c}</span>)}
      {STATES.map((s) => (
        <Fragment key={s}>
          <span className="set__row">{s}</span>
          {COLS.map(([c, ctl, sel]) => <span key={c} className="set__cell">{item(ctl, sel, s)}</span>)}
        </Fragment>
      ))}
    </div>
  );
}
const footers: [string, string, ReactNode][] = [
  ['Inline', '3 buttons', <DropdownFooter onSaveAsDefault={noop} onClear={noop} onApply={noop} />],
  ['Inline', '2 buttons', <DropdownFooter onClear={noop} onApply={noop} />],
  ['Inline', '1 button', <DropdownFooter onApply={noop} />],
  ['Stacked', '3 buttons', <DropdownFooter layout="stacked" onSaveAsDefault={noop} onClear={noop} onApply={noop} />],
  ['Inline · Overflow=Yes', '3 buttons', <DropdownFooter data-overflow="" onSaveAsDefault={noop} onClear={noop} onApply={noop} />],
  ['Inline · Disabled', '3 buttons', <DropdownFooter disabled onSaveAsDefault={noop} onClear={noop} onApply={noop} />],
];
const search = (v: string) => <div style={{ width: 254 }}><Search compact showSubmit={false} aria-label="Search" value={v} onChange={noop} /></div>;

const labelled = (title: string, note: string, node: ReactNode) => (
  <figure style={{ margin: 0, display: 'grid', gap: 'var(--space-stack-sm)', alignContent: 'start' }}>
    {node}
    <figcaption><strong className="summary">{title}</strong><br /><span className="panel__sub">{note}</span></figcaption>
  </figure>
);

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <div className="canvas__row" style={{ flexWrap: 'wrap', maxWidth: 1900 }}>
        <div className="canvas__meta">
          <h3>Dropdown</h3>
          <p>Floating panel with optional search, a scrolling option list and an optional footer. Reused by Select, Combobox, menus and filters.</p>
          <a href="#doc-dropdown">Documentation</a>
        </div>
        <section className="panel">
          <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
          <p className="panel__sub">.list-item: control × selected as columns, states as rows. .search = the public Search, Compact, no submit. .dropdown-footer layouts.</p>
          <div className="dashed" style={{ display: 'grid', gap: 'var(--space-stack-lg)' }}>
            <ItemGrid />
            <div style={{ display: 'flex', gap: 'var(--space-inline-lg)' }}>{search('')}{search('Michael Fox')}</div>
            <div style={{ display: 'flex', gap: 'var(--space-inline-lg)', flexWrap: 'wrap', maxWidth: 940, alignItems: 'start' }}>
              {footers.map(([l, b, f]) => <Fragment key={l + b}>{labelled(`${l}, ${b}`, '', f)}</Fragment>)}
            </div>
          </div>
          <footer className="panel__foot">Not published • Base and hidden components (DropdownFooter is also exported for custom panels)</footer>
        </section>
        <section className="panel">
          <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
          <p className="panel__sub">Type variants, then width and height behaviour.</p>
          <div className="dashed" style={{ display: 'grid', gap: 'var(--space-stack-xl)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-inline-lg)', alignItems: 'start' }}>
              {labelled('Type=Single', 'No control. Commits on click and closes. No footer.', single())}
              {labelled('Type=Radio', 'Commits on Apply.', radio())}
              {labelled('Type=Checkbox', 'Commits on Apply.', checkbox())}
              {labelled('Empty state', 'No matches; footer buttons disabled.', empty())}
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-inline-lg)', alignItems: 'start' }}>
              {labelled('Min width', '160 without a footer.', minWidth())}
              {labelled('Truncation', 'Ellipsis at 320; full text in a tooltip.', truncation())}
              {labelled('Wider trigger', 'Takes the trigger width (380).', wider())}
              {labelled('At max height', '400 cap; list scrolls; shadow over footer.', maxHeight())}
              {labelled('Density 0', 'Second line + right-aligned meta.', density0())}
            </div>
          </div>
          <footer className="panel__foot">Published • Main component and component sets</footer>
        </section>
      </div>
    </div>
  );
}

const both = (node: ReactNode) => (
  <div className="inst">
    <div className="inst__m" data-theme="light" style={{ justifyContent: 'flex-start', alignItems: 'flex-start' }}>{node}</div>
    <div className="inst__m" data-theme="dark" style={{ justifyContent: 'flex-start', alignItems: 'flex-start' }}>{node}</div>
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

function Variants() {
  const H = ['Type', 'Has Search', 'Has Footer', 'Footer', 'Density', 'Width', 'Content'];
  return (
    <>
      <h3>Dropdown</h3>
      <p className="summary">9 instances · 4 types (Single, Radio, Checkbox, Empty state) + width / height / density examples · defaults: Single, Has Search Yes, density -2</p>
      <p className="note">Each row is one variant; the Instance column renders the real component in light and dark. Ordered by type, then behaviour.</p>
      <Table head={H} rows={[
        [single(), 'Single', 'Yes', 'No', '—', '-2 (compact)', 'Hug, 160 min', '4 options, Option 2 selected'],
        [radio(), 'Radio', 'Yes', 'Yes', 'Inline, 3 buttons', '-2 (compact)', '286 min', '5 options, Option 2 selected'],
        [checkbox(), 'Checkbox', 'Yes', 'Yes', 'Inline, 3 buttons', '-2 (compact)', '286 min', '6 options, 2 and 4 selected'],
        [empty(), 'Checkbox · Empty state', 'Yes ("Michael Fox")', 'Yes · Disabled', 'Inline, 3 buttons', '-2 (compact)', '286 min', '"No results"'],
        [minWidth(), 'Single', 'Yes', 'No', '—', '-2 (compact)', '160 (min)', 'Short labels'],
        [truncation(), 'Single', 'Yes', 'No', '—', '-2 (compact)', '320 (max)', 'Long label truncates'],
        [wider(), 'Checkbox', 'Yes', 'Yes', 'Inline, 3 buttons', '-2 (compact)', '380 (trigger)', '6 options'],
        [maxHeight(), 'Checkbox', 'Yes', 'Yes · Overflow=Yes', 'Inline, 3 buttons', '-2 (compact)', '286 min, 400 high', '12 options, scrolls'],
        [density0(), 'Checkbox', 'No', 'Yes', 'Inline, 2 buttons', '0 (standard)', 'Hug', 'Secondary text + meta, row dividers'],
      ]} />

      <h3>Supporting component · .list-item</h3>
      <p className="summary">30 instances · Control (None / Radio / Checkbox) × Selected (No / Yes) × 5 states · internal, not published</p>
      <Table head={['Control', 'Selected', 'State']} rows={COLS.flatMap(([c, ctl, sel]) => STATES.map((s) => [item(ctl, sel, s), c.split(' · ')[0], sel ? 'Yes' : 'No', s === 'Focused' ? 'Focused (keyboard highlight)' : s]))} />

      <h3>Supporting component · .dropdown-footer</h3>
      <p className="summary">6 instances · Layout Inline / Stacked, 3 / 2 / 1 buttons, Overflow · Figma hidden; exported as DropdownFooter for custom panels</p>
      <Table head={['Layout', 'Buttons', 'Save as default', 'Clear', 'Apply']} rows={footers.map(([l, b, f]) => [f, l, b, b === '3 buttons' ? 'Tertiary Prominent' : '— (hidden)', b === '1 button' ? '— (hidden)' : 'Tertiary Subtle', 'Primary'])} />

      <h3>Supporting component · Search (Compact)</h3>
      <p className="summary">2 instances · the public Search component, compact, showSubmit off · documented on its own page</p>
      <Table head={['Value', 'Clear button']} rows={[[search(''), 'Empty (placeholder)', 'No'], [search('Michael Fox'), '"Michael Fox"', 'Yes']]} />
    </>
  );
}

const doc = (file: string, name: string) =>
  `<div id="doc-${name.toLowerCase()}">` + (marked.parse(read(file).replace(/^# .*\n/, `## ${name}\n`).replace(/^## (\d\d)/gm, '### $1').replace(/^## (?!Dropdown)/gm, '### '), { async: false }) as string) + '</div>';

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Menus &amp; Overlays</p>
      <h1>Dropdown</h1>
      <p className="lede">A reusable floating panel: optional search, a scrolling option list (Single, Radio or Checkbox) and an optional footer. Built in React from PJ&apos;s spec sheet, using design tokens only. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#try">Try it</a><a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc-dropdown">Documentation</a>
      </nav>
    </header>
    <section id="try" className="sec">
      <h2>Try it</h2>
      <p className="note">Live components. Open a dropdown, type to filter, use the arrow keys, Enter, Escape and Tab. The static instances further down are pictures of each variant.</p>
      <div data-dropdown-demo="" />
    </section>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal parts in the middle, the published component on the right.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec"><h2>Variants</h2><Variants /></section>
    <section className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: doc('src/components/Dropdown/README.md', 'Dropdown') }} />
    </section>
  </>,
);

const client = buildSync({
  entryPoints: [resolve(root, 'scripts/dropdown-demo.client.tsx')],
  bundle: true, minify: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
  loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning',
}).outputFiles[0].text;

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ButtonContent/ButtonContent.css',
  'src/components/Button/Button.css',
  'src/internal/SelectionControl/SelectionControl.css',
  'src/internal/CheckboxBox/CheckboxBox.css',
  'src/internal/RadioDot/RadioDot.css',
  'src/components/LoadingBubbles/LoadingBubbles.css',
  'src/internal/IconAction/IconAction.css',
  'src/internal/FieldBox/FieldBox.css',
  'src/components/Search/Search.css',
  'src/internal/DropdownItem/DropdownItem.css',
  'src/components/Dropdown/Dropdown.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dropdown</title>
<meta name="claude:search" content="Review page for the design system Dropdown: a reusable floating option panel with search, single, radio and checkbox selection, empty state and an Apply footer. Live playground, canvas in light and dark mode, variant tables and full documentation. Also called dropdown menu, select menu, listbox, popover or filter menu.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${pageCss}
</style>
<main>${body}</main>
<script>${client.replace(/<\/script/gi, '<\\/script')}</script>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/dropdown.html'), html);
console.log('docs/dropdown.html', (html.length / 1024).toFixed(0) + 'KB');
