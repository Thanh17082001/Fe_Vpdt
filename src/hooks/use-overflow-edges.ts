"use client";

import { useCallback, useEffect, useState } from "react";

export type OverflowEdges = { start: boolean; end: boolean };

const NONE: OverflowEdges = { start: false, end: false };
/** Sub-pixel rounding can leave a 1px gap even when fully scrolled. */
const TOLERANCE_PX = 1;

/**
 * Which sides of a horizontally scrolling element still hide content, so the UI can hint that
 * there is more to scroll to. Use the returned callback as (part of) the element's ref.
 */
export function useOverflowEdges<T extends HTMLElement>() {
  const [node, setNode] = useState<T | null>(null);
  const [edges, setEdges] = useState<OverflowEdges>(NONE);

  useEffect(() => {
    if (!node) return;
    const update = () => {
      const { scrollLeft, clientWidth, scrollWidth } = node;
      const next = {
        start: scrollLeft > TOLERANCE_PX,
        end: scrollLeft + clientWidth < scrollWidth - TOLERANCE_PX,
      };
      setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    node.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [node]);

  const ref = useCallback((element: T | null) => setNode(element), []);
  return { ref, edges };
}
