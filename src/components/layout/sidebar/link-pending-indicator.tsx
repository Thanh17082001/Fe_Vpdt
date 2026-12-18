"use client";

import { Loader2 } from "lucide-react";
import { useLinkStatus } from "next/link";

/**
 * Spinner inside a `<Link>` while its navigation is pending, so a click gets instant feedback
 * even when the next page takes a moment to render. Must be rendered as a descendant of the Link.
 */
export function LinkPendingIndicator() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <Loader2
      role="status"
      aria-label="Đang tải trang"
      className="ml-auto h-3.5 w-3.5 shrink-0 animate-spin text-muted-foreground"
    />
  );
}
