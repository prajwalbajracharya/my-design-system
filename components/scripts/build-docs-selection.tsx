/**
 * Builds the review page for Checkbox, Radio and Toggle: docs/selection-controls.html.
 * Same approach as build-docs-link.tsx: real components rendered to static HTML, token + component CSS inlined,
 * READMEs rendered. Run: npm run build-docs:selection
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { Checkbox } from '../src/components/Checkbox/Checkbox';
import { Radio } from '../src/components/Radio/Radio';
import { Toggle } from '../src/components/Toggle/Toggle';
import { CheckboxBox, type ForceState } from '../src/internal/CheckboxBox/CheckboxBox';
import { RadioDot } from '../src/internal/RadioDot/RadioDot';
import { ToggleSwitch } from '../src/internal/ToggleSwitch/ToggleSwitch';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

const STATES = ['Enabled', 'Hover', 'Pressed', 'Focused', 'Disabled'] as const;
type State = (typeof STATES)[number];
const force: Record<State, ForceState | undefined> = { Enabled: undefined, Hover: 'hover', Pressed: 'pressed', Focused: 'focused', Disabled: undefined };
const st = (s: State) => ({ 'data-force-state': force[s], disabled: s === 'Disabled', tabIndex: -1 });
const bst = (s: State) => ({ forceState: force[s], disabled: s === 'Disabled', tabIndex: -1, readOnly: true });

type CbSel = 'Unselected' | 'Selected' | 'Indeterminate';
const CB_SEL: CbSel[] = ['Unselected', 'Selected', 'Indeterminate'];
const RADIO_SEL = ['No', 'Yes'] as const;
const TOG_SEL = ['Off', 'On'] as const;
const POS = [['right', 'Right'], ['left', 'Left']] as const;

let n = 0;
const uniq = () => `r${n++}`;
const cb = (sel: CbSel, s: State) => (
  <Checkbox label="Checkbox Item" description="Secondary text" defaultChecked={sel === 'Selected'} indeterminate={sel === 'Indeterminate'} {...st(s)} />
);
const cbBase = (sel: CbSel, s: State) => (
  <CheckboxBox aria-label="Checkbox" defaultChecked={sel === 'Selected'} indeterminate={sel === 'Indeterminate'} {...bst(s)} />
);
const radio = (sel: string, s: State) => (
  <Radio name={uniq()} label="Radio Item" description="Secondary text" defaultChecked={sel === 'Yes'} {...st(s)} />
);
const radioBase = (sel: string, s: State) => <RadioDot name={uniq()} aria-label="Radio" defaultChecked={sel === 'Yes'} {...bst(s)} />;
const toggle = (pos: 'right' | 'left', sel: string, s: State) => (
  <Toggle label="Toggle Item" description={pos === 'right' ? 'Secondary text' : undefined} labelPosition={pos} defaultChecked={sel === 'On'} {...st(s)} />
);
const toggleBase = (sel: string, s: State) => <ToggleSwitch aria-label="Toggle" defaultChecked={sel === 'On'} {...bst(s)} />;

/** Property grid: states as rows, values as columns (checkbox, radio, base parts). */
function RowsGrid({ cols, cell }: { cols: readonly string[]; cell: (c: string, s: State) => ReactNode }) {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${cols.length}, max-content)`, rowGap: 'var(--space-stack-md)' }}>
      <span />
      {cols.map((c) => <span key={c} className="set__col">{c}</span>)}
      {STATES.map((s) => (
        <Fragment key={s}>
          <span className="set__row">{s}</span>
          {cols.map((c) => <span key={c} className="set__cell" style={{ justifyContent: 'flex-start' }}>{cell(c, s)}</span>)}
        </Fragment>
      ))}
    </div>
  );
}

/** Toggle grid as in Figma: states as columns; Label Right / Left × Off / On as rows. */
function ToggleGrid() {
  return (
    <div className="set" style={{ gridTemplateColumns: `max-content repeat(${STATES.length}, max-content)`, rowGap: 'var(--space-stack-md)' }}>
      <span />
      {STATES.map((s) => <span key={s} className="set__col">{s}</span>)}
      {POS.map(([p, pl]) => (
        <Fragment key={p}>
          <span className="set__type">Label {pl}</span>
          {TOG_SEL.map((sel) => (
            <Fragment key={sel}>
              <span className="set__row">{sel}</span>
              {STATES.map((s) => <span key={s} className="set__cell" style={{ justifyContent: 'flex-start' }}>{toggle(p, sel, s)}</span>)}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

function Row({ title, desc, base, baseNote, pub, pubNote }: { title: string; desc: string; base: ReactNode; baseNote: string; pub: ReactNode; pubNote: string }) {
  return (
    <div className="canvas__row" style={{ marginBottom: 'var(--space-stack-xl)' }}>
      <div className="canvas__meta">
        <h3>{title}</h3>
        <p>{desc}</p>
        <a href={`#doc-${title.toLowerCase()}`}>Documentation</a>
      </div>
      <section className="panel">
        <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
        <p className="panel__sub">{baseNote}</p>
        <div className="dashed">{base}</div>
        <footer className="panel__foot">Not published • Base and hidden components</footer>
      </section>
      <section className="panel">
        <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
        <p className="panel__sub">{pubNote}</p>
        <div className="dashed">{pub}</div>
        <footer className="panel__foot">Published • Main component and component sets</footer>
      </section>
    </div>
  );
}

function Canvas({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className="canvas" data-theme={mode}>
      <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
      <Row
        title="Checkbox" desc="Select any number of options, or one setting that applies on submit. 15 variants."
        baseNote=".CheckboxBox: the bare box, halo and focus ring." base={<RowsGrid cols={CB_SEL} cell={cbBase} />}
        pubNote="Checkbox: states as rows, selection as columns." pub={<RowsGrid cols={CB_SEL} cell={cb} />}
      />
      <Row
        title="Radio" desc="Pick exactly one option from a short list. 10 variants."
        baseNote=".RadioDot: ring, dot, halo and focus ring." base={<RowsGrid cols={RADIO_SEL.map((s) => s)} cell={radioBase} />}
        pubNote="Radio: states as rows, Selected No / Yes as columns." pub={<RowsGrid cols={RADIO_SEL.map((s) => s)} cell={radio} />}
      />
      <Row
        title="Toggle" desc="Turn one setting on or off, immediately. 20 variants."
        baseNote=".ToggleSwitch: track, thumb and focus ring." base={<RowsGrid cols={TOG_SEL.map((s) => s)} cell={toggleBase} />}
        pubNote="Toggle: states as columns, Label Right / Left × Off / On as rows." pub={<ToggleGrid />}
      />
    </div>
  );
}

const both = (node: ReactNode) => (
  <div className="inst">
    <div className="inst__m" data-theme="light" style={{ justifyContent: 'flex-start' }}>{node}</div>
    <div className="inst__m" data-theme="dark" style={{ justifyContent: 'flex-start' }}>{node}</div>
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
const forEachSel = <T extends string>(sels: readonly T[], f: (sel: T, s: State) => ReactNode[]) => sels.flatMap((sel) => STATES.map((s) => f(sel, s)));

function Variants() {
  return (
    <>
      <h3>Checkbox</h3>
      <p className="summary">15 instances · 3 selection values × 5 states · defaults: Unselected, Enabled, label and secondary text shown</p>
      <p className="note">Each row is one variant; the Instance column renders the real component in light and dark. Ordered by selection, then state. Hover, Pressed and Focused are forced for display.</p>
      <Table head={['Selected', 'State', 'Label', 'Secondary text']} rows={forEachSel(CB_SEL, (sel, s) => [cb(sel, s), sel, s, 'Checkbox Item', 'Yes · "Secondary text"'])} />
      <h3>Supporting component · .CheckboxBox</h3>
      <p className="summary">15 instances · internal building block, not published</p>
      <Table head={['Selected', 'State']} rows={forEachSel(CB_SEL, (sel, s) => [cbBase(sel, s), sel, s])} />

      <h3>Radio</h3>
      <p className="summary">10 instances · Selected No / Yes × 5 states · defaults: No, Enabled, label and secondary text shown</p>
      <p className="note">Ordered by selection, then state.</p>
      <Table head={['Selected', 'State', 'Label', 'Secondary text']} rows={forEachSel(RADIO_SEL, (sel, s) => [radio(sel, s), sel, s, 'Radio Item', 'Yes · "Secondary text"'])} />
      <h3>Supporting component · .RadioDot</h3>
      <p className="summary">10 instances · internal building block, not published</p>
      <Table head={['Selected', 'State']} rows={forEachSel(RADIO_SEL, (sel, s) => [radioBase(sel, s), sel, s])} />

      <h3>Toggle</h3>
      <p className="summary">20 instances · Label Right / Left × Off / On × 5 states · defaults: Label Right, Off, Enabled</p>
      <p className="note">Ordered by label position, then Off / On, then state. Label Left shows no secondary text in the screenshot.</p>
      <Table
        head={['Label', 'Selected', 'State', 'Label text', 'Secondary text']}
        rows={POS.flatMap(([p, pl]) => forEachSel(TOG_SEL, (sel, s) => [toggle(p, sel, s), pl, sel, s, 'Toggle Item', p === 'right' ? 'Yes · "Secondary text"' : 'No']))}
      />
      <h3>Supporting component · .ToggleSwitch</h3>
      <p className="summary">10 instances · internal building block, not published</p>
      <Table head={['Selected', 'State']} rows={forEachSel(TOG_SEL, (sel, s) => [toggleBase(sel, s), sel, s])} />
    </>
  );
}

const doc = (file: string, name: string) =>
  `<div id="doc-${name.toLowerCase()}">` + (marked.parse(read(file).replace(/^# .*\n/, `## ${name}\n`).replace(/^## (\d\d)/gm, '### $1').replace(/^## (?!Checkbox|Radio|Toggle)/gm, '### '), { async: false }) as string) + '</div>';

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Inputs &amp; Forms</p>
      <h1>Checkbox, Radio and Toggle</h1>
      <p className="lede">Selection controls. Built in React from two screenshots (the public sets and the hidden base sets), using design tokens only. Each public component composes an internal base part. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#canvas">Canvas</a><a href="#variants">Variants</a><a href="#doc-checkbox">Checkbox doc</a><a href="#doc-radio">Radio doc</a><a href="#doc-toggle">Toggle doc</a>
      </nav>
    </header>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Per component: name and description on the left, internal base part in the middle, the published set on the right. These are live controls: click them.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec"><h2>Variants</h2><Variants /></section>
    <section className="sec doc">
      <h2>Documentation</h2>
      <div dangerouslySetInnerHTML={{ __html: doc('src/components/Checkbox/README.md', 'Checkbox') }} />
      <div dangerouslySetInnerHTML={{ __html: doc('src/components/Radio/README.md', 'Radio') }} />
      <div dangerouslySetInnerHTML={{ __html: doc('src/components/Toggle/README.md', 'Toggle') }} />
    </section>
  </>,
);

const tokensDir = resolve(root, '../tokens');
const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(tokensDir, f), 'utf8')).join('\n');
const compCss = [
  'src/internal/SelectionControl/SelectionControl.css',
  'src/internal/CheckboxBox/CheckboxBox.css',
  'src/internal/RadioDot/RadioDot.css',
  'src/internal/ToggleSwitch/ToggleSwitch.css',
  'src/internal/ChoiceField/ChoiceField.css',
].map(read).join('\n');
const pageCss = read('scripts/docs-page.css');

const html = `<!DOCTYPE html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Checkbox, Radio and Toggle</title>
<meta name="claude:search" content="Review page for the design system checkbox, radio button and toggle switch components. Shows each component set and its internal base part in light and dark mode, variant tables with live previews, and the full component documentation. Also called selection controls or form controls.">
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
writeFileSync(resolve(root, 'docs/selection-controls.html'), html);
console.log('docs/selection-controls.html', (html.length / 1024).toFixed(0) + 'KB');
