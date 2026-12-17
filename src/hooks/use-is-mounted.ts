import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns `false` during SSR and the hydration pass, `true` afterwards.
 * Use it to gate client-only UI (Recharts, window/localStorage reads) without
 * hydration mismatches and without an extra effect-driven re-render.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
