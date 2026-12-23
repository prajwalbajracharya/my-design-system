/**
 * INTERNAL date helpers. Dates travel as plain ISO strings ("2025-01-12"): no time zone, so a picked day never shifts,
 * and they compare with < and >. Date objects are used only for arithmetic, always in UTC.
 */
export type IsoDate = string;

const pad = (n: number, len = 2) => String(n).padStart(len, '0');
export const iso = (y: number, m: number, d: number): IsoDate => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
const toUtc = (s: IsoDate) => new Date(`${s}T00:00:00Z`);
const fromUtc = (d: Date): IsoDate => iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());

/** Today in the person's own time zone. */
export const todayIso = (): IsoDate => {
  const d = new Date();
  return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
};

export const addDays = (s: IsoDate, n: number): IsoDate => {
  const d = toUtc(s);
  d.setUTCDate(d.getUTCDate() + n);
  return fromUtc(d);
};

/** "2025-01" of a date. */
export const monthOf = (s: IsoDate) => s.slice(0, 7);
export const daysInMonth = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};
export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return monthOf(fromUtc(d));
};
/** Same day n months away, clamped to the end of a shorter month (Jan 31 + 1 = Feb 28). */
export const shiftMonth = (s: IsoDate, n: number): IsoDate => {
  const month = addMonths(monthOf(s), n);
  return `${month}-${pad(Math.min(Number(s.slice(8)), daysInMonth(month)))}`;
};
/** 0 = Sunday ... 6 = Saturday. */
export const weekday = (s: IsoDate) => toUtc(s).getUTCDay();

/** Weeks of a month; days outside the month are null (left blank, as drawn). */
export function monthWeeks(month: string, weekStartsOn: number): (IsoDate | null)[][] {
  const lead = (weekday(`${month}-01`) - weekStartsOn + 7) % 7;
  const cells: (IsoDate | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= daysInMonth(month); d++) cells.push(`${month}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

// ---- display ----
const fmt = (s: IsoDate, locale: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' }).format(toUtc(s));

/** "Jan 12, 2025" */
export const formatMedium = (s: IsoDate, locale: string) => fmt(s, locale, { year: 'numeric', month: 'short', day: 'numeric' });
/** "Jan 12" */
export const formatShort = (s: IsoDate, locale: string) => fmt(s, locale, { month: 'short', day: 'numeric' });
/** "Sunday, January 12, 2025" */
export const formatFull = (s: IsoDate, locale: string) => fmt(s, locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
/** "January 2025" */
export const formatMonth = (month: string, locale: string) => fmt(`${month}-01`, locale, { year: 'numeric', month: 'long' });
/** Weekday names in column order. 2023-01-01 is a Sunday. */
export const weekdayNames = (locale: string, weekStartsOn: number, style: 'short' | 'long') =>
  Array.from({ length: 7 }, (_, i) => fmt(addDays('2023-01-01', weekStartsOn + i), locale, { weekday: style }));

// ---- typing ----
type Part = 'month' | 'day' | 'year';
const LEN: Record<Part, number> = { month: 2, day: 2, year: 4 };
const HINT: Record<Part, string> = { month: 'MM', day: 'DD', year: 'YYYY' };
const SEP = ' / ';

/** The order a locale writes a numeric date in: month first in en-US, day first in en-GB, year first in ja. */
export const dateOrder = (locale: string): Part[] =>
  new Intl.DateTimeFormat(locale, { calendar: 'gregory', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date())
    .map((p) => p.type)
    .filter((t): t is Part => t in LEN);

/** "MM / DD / YYYY" */
export const datePlaceholder = (locale: string) => dateOrder(locale).map((p) => HINT[p]).join(SEP);

/** "01 / 12 / 2025" */
export const formatNumeric = (s: IsoDate, locale: string) => {
  const v: Record<Part, string> = { year: s.slice(0, 4), month: s.slice(5, 7), day: s.slice(8) };
  return dateOrder(locale).map((p) => v[p]).join(SEP);
};

const digits = (s: string) => s.replace(/\D/g, '');

/** Formats while typing: adds the separators, pads "1/" to "01 / ", accepts a pasted ISO date. */
export function maskDate(raw: string, prev: string, locale: string): string {
  if (/^\s*\d{4}-\d{2}-\d{2}\s*$/.test(raw)) return formatNumeric(raw.trim(), locale);
  const lens = dateOrder(locale).map((p) => LEN[p]);
  // Backspace over a separator: also remove the digit before it, otherwise the separator comes straight back.
  if (raw.length < prev.length && digits(raw) === digits(prev)) raw = digits(raw).slice(0, -1);
  const segs = [''];
  for (const ch of raw) {
    let i = segs.length - 1;
    if (/\d/.test(ch)) {
      if (segs[i].length === lens[i]) {
        if (i === 2) break;
        segs.push('');
        i++;
      }
      segs[i] += ch;
    } else if (segs[i] && i < 2) {
      if (segs[i].length < lens[i] && lens[i] === 2) segs[i] = segs[i].padStart(2, '0');
      if (segs[i].length === lens[i]) segs.push('');
    }
  }
  const last = segs.length - 1;
  return segs.join(SEP) + (last < 2 && segs[last].length === lens[last] ? SEP : '');
}

/** ISO date from typed text, or null when incomplete or not a real day (Feb 30). */
export function parseDate(text: string, locale: string): IsoDate | null {
  const seg = text.split('/').map((s) => s.trim());
  if (seg.length !== 3) return null;
  const v = {} as Record<Part, string>;
  dateOrder(locale).forEach((p, i) => { v[p] = seg[i]; });
  if (!/^[1-9]\d{3}$/.test(v.year) || !/^\d{2}$/.test(v.month) || !/^\d{2}$/.test(v.day)) return null;
  const m = Number(v.month), d = Number(v.day);
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(`${v.year}-${v.month}`)) return null;
  return `${v.year}-${v.month}-${v.day}`;
}

// ---- limits ----
export interface DateLimits {
  /** Earliest day that can be picked, "YYYY-MM-DD". */
  min?: IsoDate;
  /** Latest day that can be picked, "YYYY-MM-DD". */
  max?: IsoDate;
  /** Return true for days that cannot be picked (holidays, fully booked days). */
  isDateUnavailable?: (date: IsoDate) => boolean;
}
export const isUnavailable = (s: IsoDate, { min, max, isDateUnavailable }: DateLimits) =>
  (min != null && s < min) || (max != null && s > max) || Boolean(isDateUnavailable?.(s));
