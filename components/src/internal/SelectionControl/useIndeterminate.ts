import { useCallback, useEffect, useRef, type Ref } from 'react';

/** Sets input.indeterminate (it has no HTML attribute) and forwards the caller's ref. */
export function useInputRef(indeterminate: boolean, forwarded?: Ref<HTMLInputElement>) {
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return useCallback(
    (node: HTMLInputElement | null) => {
      inner.current = node;
      if (node) node.indeterminate = indeterminate;
      if (typeof forwarded === 'function') forwarded(node);
      else if (forwarded) (forwarded as { current: HTMLInputElement | null }).current = node;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [forwarded],
  );
}
