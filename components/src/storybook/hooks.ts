import { useEffect, useRef, useState } from 'react';

/** Selection over the ids that are on screen. Filtered-out rows drop out, so an action never touches a hidden row. */
export function useSelection(visibleIds: string[]) {
  const [picked, setPicked] = useState<string[]>([]);
  const selected = visibleIds.filter((id) => picked.includes(id));
  const set = (ids: string[], on: boolean) => setPicked(on ? [...new Set([...selected, ...ids])] : selected.filter((id) => !ids.includes(id)));
  return {
    selected,
    set,
    clear: () => setPicked([]),
    /** Checkbox props for one id, or for a parent of several (mixed when only some are selected). */
    checkbox: (ids: string[]) => {
      const n = ids.filter((id) => selected.includes(id)).length;
      return {
        checked: ids.length > 0 && n === ids.length,
        indeterminate: n > 0 && n < ids.length,
        disabled: ids.length === 0,
        onChange: (e: { target: { checked: boolean } }) => set(ids, e.target.checked),
      };
    },
  };
}

/** Stands in for a request: `pending` is true for a moment after `start`, then `done` runs. */
export function useFakeRequest(ms = 1200) {
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = (done?: () => void) => {
    clearTimeout(timer.current);
    setPending(true);
    timer.current = setTimeout(() => { setPending(false); done?.(); }, ms);
  };
  return { pending, start };
}
