"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Search, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { PermissionGroup } from "../types";
import { normalizeText, toggleKeys } from "../utils/permission-matrix";

type PermissionMatrixProps = {
  groups: PermissionGroup[];
  selected: ReadonlySet<string>;
  onChange: (next: Set<string>) => void;
  disabled?: boolean;
};

/** 3-column collapsible permission-group grid matching the BE permission catalog. */
export function PermissionMatrix({ groups, selected, onChange, disabled }: PermissionMatrixProps) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const filteredGroups = useMemo(() => {
    const q = normalizeText(search.trim());
    if (!q) return groups;
    return groups
      .map((group) => {
        const groupMatch = normalizeText(group.moduleLabel).includes(q);
        const permissions = groupMatch
          ? group.permissions
          : group.permissions.filter(
              (p) => normalizeText(p.description).includes(q) || normalizeText(p.key).includes(q),
            );
        return { ...group, permissions };
      })
      .filter((group) => group.permissions.length > 0);
  }, [groups, search]);

  const allKeys = useMemo(
    () => filteredGroups.flatMap((g) => g.permissions.map((p) => p.key)),
    [filteredGroups],
  );
  // Counted on the visible (filtered) keys, so the label never reads like "15/13".
  const visibleSelectedCount = allKeys.filter((k) => selected.has(k)).length;
  const allSelected = allKeys.length > 0 && visibleSelectedCount === allKeys.length;
  const someSelected = !allSelected && visibleSelectedCount > 0;
  const isSelectAllDisabled = disabled || allKeys.length === 0;
  const allExpanded =
    filteredGroups.length > 0 && filteredGroups.every((g) => expanded.has(g.module));

  const toggleGroupExpand = (module: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(module)) next.delete(module);
      else next.add(module);
      return next;
    });
  };

  const toggleAllExpand = () => {
    if (allExpanded) {
      setExpanded(new Set());
    } else {
      setExpanded(new Set(filteredGroups.map((g) => g.module)));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* A labelled checkbox, not a button wrapping one: nested buttons are invalid HTML. */}
          <label
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-medium shadow-xs transition-colors hover:bg-muted",
              isSelectAllDisabled && "cursor-not-allowed opacity-50 hover:bg-background",
            )}
          >
            <Checkbox
              checked={allSelected ? true : someSelected ? "indeterminate" : false}
              disabled={isSelectAllDisabled}
              onCheckedChange={(checked) =>
                onChange(toggleKeys(selected, allKeys, checked === true))
              }
            />
            Chọn tất cả
            <span className="font-mono text-muted-foreground">
              {visibleSelectedCount}/{allKeys.length}
            </span>
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filteredGroups.length === 0}
            onClick={toggleAllExpand}
            className="gap-1.5"
          >
            {allExpanded ? (
              <>
                <ChevronUp className="size-4" aria-hidden />
                Thu gọn tất cả
              </>
            ) : (
              <>
                <ChevronDown className="size-4" aria-hidden />
                Mở rộng tất cả
              </>
            )}
          </Button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            // The matrix sits inside the role form: Enter here must not submit it.
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            aria-label="Tìm nhóm hoặc quyền"
            placeholder="Tìm nhóm hoặc quyền..."
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      {filteredGroups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border py-10 text-center">
          <SearchX className="size-6 text-muted-foreground" aria-hidden />
          <p className="text-sm text-muted-foreground">Không có quyền nào khớp bộ lọc.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => setSearch("")}>
            Xoá bộ lọc
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((group) => {
            const keys = group.permissions.map((p) => p.key);
            const groupAll = keys.length > 0 && keys.every((k) => selected.has(k));
            const groupSome = !groupAll && keys.some((k) => selected.has(k));
            const isOpen = expanded.has(group.module) || search.trim().length > 0;

            return (
              <div
                key={group.module}
                className={cn(
                  "rounded-xl border border-border bg-card transition-colors",
                  isOpen && "bg-muted/20",
                )}
              >
                <div className="flex items-center gap-2 px-3 py-2.5">
                  <Checkbox
                    id={`perm-group-${group.module}`}
                    checked={groupAll ? true : groupSome ? "indeterminate" : false}
                    disabled={disabled}
                    onCheckedChange={(checked) =>
                      onChange(toggleKeys(selected, keys, checked === true))
                    }
                    aria-label={`Chọn tất cả quyền ${group.moduleLabel}`}
                  />
                  <button
                    type="button"
                    onClick={() => toggleGroupExpand(group.module)}
                    aria-expanded={isOpen}
                    className="flex flex-1 items-center justify-between gap-2 text-left text-sm font-medium text-foreground focus-visible:outline-none"
                  >
                    <span className="truncate">{group.moduleLabel}</span>
                    {isOpen ? (
                      <ChevronUp className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    ) : (
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    )}
                  </button>
                </div>

                {isOpen && (
                  <div className="space-y-2 border-t border-border/60 px-3 py-2.5">
                    {group.permissions.map((permission) => {
                      const checked = selected.has(permission.key);
                      return (
                        <label
                          key={permission.key}
                          className={cn(
                            "flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-foreground",
                            disabled && "cursor-not-allowed opacity-70",
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            disabled={disabled}
                            onCheckedChange={(next) =>
                              onChange(toggleKeys(selected, [permission.key], next === true))
                            }
                            className="mt-0.5"
                          />
                          <span className="flex-1">
                            {permission.description}
                            {permission.isSensitive && (
                              <span className="ml-1.5 inline-block rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
                                Nhạy cảm
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
