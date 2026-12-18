"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import type { ComboboxOption } from "@/components/ui/combobox";
import { searchAuditActorsAction } from "../actions/audit-actions";

const SEARCH_DELAY_MS = 300;

/**
 * Debounced server search over accounts for the "performed by" filter. The picked actor stays in
 * the options even when a later search does not match it, so the field keeps showing its name.
 */
export function useActorSearch(selected: ComboboxOption | null) {
  const [found, setFound] = useState<ComboboxOption[]>([]);
  const [isLoading, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const search = (term: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startTransition(async () => {
        const result = await searchAuditActorsAction(term);
        if (!result.success || !result.data) return void toast.error(result.message);
        setFound(result.data);
      });
    }, SEARCH_DELAY_MS);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  const options =
    selected && !found.some((option) => option.value === selected.value)
      ? [selected, ...found]
      : found;
  return { options, isLoading, search };
}
