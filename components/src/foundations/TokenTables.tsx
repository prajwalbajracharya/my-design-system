import type { CSSProperties, ReactNode } from 'react';
import { formatValue, refName, usageText, type Token, type TokenSide } from './tokenData';
import './foundations.css';

/** Tables live inside Storybook docs, whose page is always light: pin the mode so an OS in dark mode doesn't mix the two. */
const Frame = ({ children }: { children: ReactNode }) => (
  <div data-theme="light" className="fd-frame sb-unstyled" tabIndex={0}>{children}</div>
);

function Value({ side }: { side: TokenSide }) {
  const ref = typeof side.ref === 'string' ? refName(side.ref) : null;
  return (
    <span className="fd-value">
      {ref && <span>{ref}{side.alpha != null && ` at ${Math.round(side.alpha * 100)}%`}</span>}
      <span className={ref ? 'fd-value__resolved' : undefined}>{formatValue(side.value)}</span>
    </span>
  );
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <Frame>
      <table className="fd-table">
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </Frame>
  );
}
const Name = ({ token }: { token: Token }) => <th scope="row"><code>{token.var.slice(2)}</code></th>;

const Swatch = ({ token, mode }: { token: Token; mode: 'light' | 'dark' }) => (
  <span className="fd-swatch" data-theme={mode}><span style={{ background: `var(${token.var})` }} /></span>
);

/** Colour tokens: a live swatch and the reference for each mode, plus the usage note. */
export function ColorTable({ tokens }: { tokens: Token[] }) {
  return (
    <Table head={['Token', 'Light', 'Dark', 'Description']}>
      {tokens.map((t) => (
        <tr key={t.var}>
          <Name token={t} />
          <td><span className="fd-color"><Swatch token={t} mode="light" /><Value side={t.light} /></span></td>
          <td><span className="fd-color"><Swatch token={t} mode="dark" /><Value side={t.dark ?? t.light} /></span></td>
          <td>{usageText(t)}</td>
        </tr>
      ))}
    </Table>
  );
}

/** Theme roles and palettes: one row per ramp, one swatch per step. */
export function RampTable({ tokens }: { tokens: Token[] }) {
  const ramps = new Map<string, Token[]>();
  for (const t of tokens) {
    const name = t.var.replace(/^--color-/, '').replace(/-[^-]+$/, '');
    ramps.set(name, [...(ramps.get(name) ?? []), t]);
  }
  return (
    <Table head={['Ramp', 'Steps']}>
      {[...ramps].map(([name, steps]) => (
        <tr key={name}>
          <th scope="row"><code>{name}</code></th>
          <td>
            <ul className="fd-ramp">
              {steps.map((t) => (
                <li key={t.var}>
                  <span className="fd-swatch"><span style={{ background: `var(${t.var})` }} /></span>
                  <span>{t.var.split('-').pop()}</span>
                  <Value side={t.light} />
                </li>
              ))}
            </ul>
          </td>
        </tr>
      ))}
    </Table>
  );
}

export type PreviewKind = 'length' | 'radius' | 'border' | 'duration' | 'easing' | 'none';
const preview = (kind: PreviewKind, v: string): ReactNode => {
  const s = (style: CSSProperties, className: string) => <span className={className} style={style} />;
  if (kind === 'length') return s({ width: `var(${v})` }, 'fd-bar');
  if (kind === 'radius') return s({ borderRadius: `var(${v})` }, 'fd-box');
  if (kind === 'border') return s({ borderBlockStartWidth: `var(${v})` }, 'fd-rule');
  if (kind === 'duration') return s({ animationDuration: `calc(var(${v}) * 4)` }, 'fd-mover');
  if (kind === 'easing') return s({ animationTimingFunction: `var(${v})` }, 'fd-mover');
  return null;
};

/** Spacing, sizing, shape and motion tokens. */
export function ValueTable({ tokens, kind }: { tokens: Token[]; kind: PreviewKind }) {
  const withPreview = kind !== 'none';
  return (
    <Table head={['Token', 'Value', ...(withPreview ? ['Preview'] : []), 'Description']}>
      {tokens.map((t) => (
        <tr key={t.var}>
          <Name token={t} />
          <td><Value side={t.light} /></td>
          {withPreview && <td>{preview(kind, t.var)}</td>}
          <td>{usageText(t)}</td>
        </tr>
      ))}
    </Table>
  );
}

const SAMPLE = 'Aa The quick brown fox';
export type TypeProperty = 'fontSize' | 'fontWeight' | 'lineHeight' | 'letterSpacing' | 'fontFamily';

/** One font property per token, shown on sample text. */
export function TypeTable({ tokens, property }: { tokens: Token[]; property: TypeProperty }) {
  return (
    <Table head={['Token', 'CSS variable', 'Value', 'Preview']}>
      {tokens.map((t) => (
        <tr key={t.var}>
          <Name token={t} />
          <td><code>var({t.var})</code></td>
          <td><Value side={t.light} /></td>
          <td>
            <span className={`fd-sample fd-sample--${property}`} style={{ [property]: `var(${t.var})` }}>
              {SAMPLE}{property === 'lineHeight' && <><br />jumps over the lazy dog</>}
            </span>
          </td>
        </tr>
      ))}
    </Table>
  );
}

/** Composite text styles: size, line height, weight and tracking in one class. */
export function TextStyleTable({ tokens }: { tokens: Token[] }) {
  return (
    <Table head={['Class', 'Size / line height / weight', 'Preview', 'Use for']}>
      {tokens.map((t) => (
        <tr key={t.var}>
          <th scope="row"><code>{t.class}</code></th>
          <td>{formatValue(t.light.value)}</td>
          <td><span className={t.class?.slice(1)}>{SAMPLE}</span></td>
          <td>{t.usage.split(' Class .')[0]}</td>
        </tr>
      ))}
    </Table>
  );
}
