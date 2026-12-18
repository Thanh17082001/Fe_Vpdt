"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

export type SortState = { key: string; direction: "asc" | "desc" } | null;

/**
 * Table state lives in the URL (`?page&limit&search&sort=field:dir&<filters>`) so a filtered
 * view survives refresh and can be shared. Changing anything but the page resets to page 1.
 */
export function useTableUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const get = useCallback((key: string) => searchParams.get(key) ?? undefined, [searchParams]);

  const setParams = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in patch)) next.delete("page");
      const query = next.toString();
      startTransition(() =>
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }),
      );
    },
    [pathname, router, searchParams],
  );

  const sortParam = get("sort");
  const [sortKey, sortDir] = sortParam?.split(":") ?? [];
  const sort: SortState =
    sortKey && (sortDir === "asc" || sortDir === "desc")
      ? { key: sortKey, direction: sortDir }
      : null;

  return { get, setParams, sort, isPending };
}
