"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/types/action";
import type { Paginated } from "@/types/api";
import type { AuditEntry, AuditPage } from "../types";

const LOAD_ERROR = "Không tải được nhật ký.";

/**
 * Paged history driven by a server action. The query only moves once its page has loaded, so a
 * failed load leaves the current page and filter on screen.
 */
export function useAuditPages<Q extends AuditPage>(
  initialQuery: Q,
  initial: Paginated<AuditEntry>,
  fetchPage: (query: Q) => Promise<ActionResult<Paginated<AuditEntry>>>,
) {
  const [query, setQuery] = useState(initialQuery);
  const [history, setHistory] = useState(initial);
  const [isPending, startTransition] = useTransition();

  const load = (next: Q) => {
    startTransition(async () => {
      const result = await fetchPage(next);
      if (!result.success || !result.data) {
        toast.error(result.message ?? LOAD_ERROR);
        return;
      }
      setQuery(next);
      setHistory(result.data);
    });
  };

  return { query, history, isPending, load };
}
