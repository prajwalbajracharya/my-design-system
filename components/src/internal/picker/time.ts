/** INTERNAL time helpers. Times travel as 24-hour "HH:mm" strings, like the native time input. */
export type TimeValue = string;
export type HourCycle = 12 | 24;
export type Period = 'am' | 'pm';

/** What has been chosen so far. `hour` is as shown: 1 to 12 with a period, or 0 to 23. */
export interface TimeParts { hour: number | null; minute: number | null; period: Period | null }
export const emptyTime: TimeParts = { hour: null, minute: null, period: null };

export const pad2 = (n: number) => String(n).padStart(2, '0');

export function toParts(value: TimeValue | null, cycle: HourCycle): TimeParts {
  if (!value) return emptyTime;
  const [h, m] = value.split(':').map(Number);
  return cycle === 24 ? { hour: h, minute: m, period: null } : { hour: h % 12 || 12, minute: m, period: h < 12 ? 'am' : 'pm' };
}

/** "HH:mm", or null while something is missing. */
export function fromParts({ hour, minute, period }: TimeParts, cycle: HourCycle): TimeValue | null {
  if (hour == null || minute == null || (cycle === 12 && !period)) return null;
  const h = cycle === 24 ? hour : (hour % 12) + (period === 'pm' ? 12 : 0);
  return `${pad2(h)}:${pad2(minute)}`;
}

export interface PeriodNames { am: string; pm: string }

/** "5:05 PM" or "17:05"; unfinished times give "5:" and "5:05". */
export function formatParts({ hour, minute, period }: TimeParts, cycle: HourCycle, names: PeriodNames) {
  if (hour == null) return '';
  const h = cycle === 24 ? pad2(hour) : String(hour);
  return `${h}:${minute == null ? '' : pad2(minute)}${minute != null && period ? ` ${names[period]}` : ''}`;
}

/**
 * Reads what someone typed: "5", "5:", "5:05", "5:05 pm", "505p", "17:05". Returns null for text that is not a time.
 * An hour above 12 settles the period by itself.
 */
export function parseTime(text: string, cycle: HourCycle, names: PeriodNames): TimeParts | null {
  let t = text.trim().toLocaleLowerCase();
  if (!t) return emptyTime;
  let period: Period | null = null;
  for (const p of ['am', 'pm'] as const) {
    const name = names[p].toLocaleLowerCase();
    const hit = [name, `${p[0]}.m.`, p, p[0]].find((s) => t.endsWith(s));
    if (hit) { period = p; t = t.slice(0, -hit.length).trim(); break; }
  }
  const m = /^(\d{1,2})(?:\s*[:.]\s*(\d{0,2}))?$/.exec(t) ?? /^(\d{1,2})(\d{2})$/.exec(t);
  if (!m) return null;
  const h = Number(m[1]);
  const minute = m[2]?.length === 2 ? Number(m[2]) : null;
  if (h > 23 || (minute ?? 0) > 59 || (period && (h < 1 || h > 12))) return null;
  if (cycle === 24) return { hour: period ? (h % 12) + (period === 'pm' ? 12 : 0) : h, minute, period: null };
  if (h === 0 || h > 12) return { hour: h % 12 || 12, minute, period: h < 12 ? 'am' : 'pm' };
  return { hour: h, minute, period };
}

/** Every time of the day at a fixed interval, inside min and max. */
export function timeList(step: number, min = '00:00', max = '23:59'): TimeValue[] {
  const out: TimeValue[] = [];
  for (let t = 0; t < 24 * 60; t += step) {
    const v = `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
    if (v >= min && v <= max) out.push(v);
  }
  return out;
}

export const nowTime = (): TimeValue => {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
