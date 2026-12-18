"use client";

import { useMemo } from "react";
import type { PermissionGroup } from "../types";

/** Name of a permission key from the catalog; an unknown key (since removed) shows as is. */
export function usePermissionLabel(groups: PermissionGroup[]): (key: string) => string {
  return useMemo(() => {
    const labels = new Map(
      groups.flatMap((group) => group.permissions.map((p) => [p.key, p.description])),
    );
    return (key: string) => labels.get(key) ?? key;
  }, [groups]);
}
