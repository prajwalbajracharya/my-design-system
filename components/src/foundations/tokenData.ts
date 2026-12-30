// Reads the generated token files. Nothing on the Foundations pages is typed by hand: change a token, rebuild, and
// these pages follow.
import index from '../../../tokens/tokens.index.json';
import globals from '../../../tokens/global.tokens.json';

export type TokenLayer = 'global' | 'theme' | 'alias' | 'semantic' | 'component';
export type TokenValue = string | number | number[] | Record<string, string | number>;
export interface TokenSide {
  /** What the token points at, e.g. "{color.neutral.100}". Null for a raw global value. */
  ref: string | Record<string, string> | null;
  value: TokenValue;
  /** Opacity for translucent colours. */
  alpha?: number;
}
export interface Token {
  var: string;
  layer: TokenLayer;
  type: string;
  class?: string;
  light: TokenSide;
  /** Null when the value is the same in both modes. */
  dark: TokenSide | null;
  usage: string;
}

export const tokens = (index as unknown as { tokens: Token[] }).tokens;

/** Tokens whose CSS variable starts with the prefix, in file order. Throws on no match, so a renamed token is noticed. */
export function byPrefix(prefix: string, layer?: TokenLayer): Token[] {
  const found = tokens.filter((t) => t.var.startsWith(prefix) && (!layer || t.layer === layer));
  if (!found.length) throw new Error(`Foundations: no tokens start with "${prefix}". Was the group renamed?`);
  return found;
}

type RawToken = { $value: TokenValue; $description?: string };
type RawGroup = Record<string, RawToken>;
const raw = globals as unknown as { motion: Record<string, RawGroup>; 'font-family': RawGroup };

// Motion and font family are not in tokens.index.json yet, so they come from the global token file.
const fromGlobal = (path: string, group: RawGroup): Token[] =>
  Object.entries(group)
    .filter(([k]) => !k.startsWith('$'))
    .map(([k, t]) => ({
      var: `--${path}-${k}`, layer: 'global', type: path, light: { ref: null, value: t.$value }, dark: null, usage: t.$description ?? '',
    }));

export const motionDuration = fromGlobal('motion-duration', raw.motion.duration);
export const motionEasing = fromGlobal('motion-easing', raw.motion.easing);
export const fontFamily = fromGlobal('font-family', raw['font-family']);

/** "{color.neutral.100}" to "color-neutral-100". */
export const refName = (ref: string) => ref.replace(/[{}]/g, '').replace(/\./g, '-');
export const formatValue = (v: TokenValue): string => {
  if (Array.isArray(v)) return `cubic-bezier(${v.join(', ')})`;
  if (typeof v === 'object') return `${v.fontSize} / ${v.lineHeight} / ${v.fontWeight}`;
  return String(v);
};
/** Usage notes in the index can lead with the reference; the table has its own column for that. */
export const usageText = (t: Token) => t.usage.replace(/^→.*?\. (?=[A-Z])/, '');
