"use client";

import * as React from "react";
import { Command } from "cmdk";
import { Check, ChevronsUpDown, Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldBase } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type ComboboxOption = { value: string; label: string; hint?: string };

export type ComboboxProps = {
  id?: string;
  value: string | undefined;
  onValueChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  /** Server-side search: called (debounced by the caller) instead of filtering in memory. */
  onSearch?: (term: string) => void;
  /** E.g. to load the first page of a server-searched list only once it is opened. */
  onOpenChange?: (open: boolean) => void;
  isLoading?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  /** For a picker without a visible label (e.g. a list filter). */
  "aria-label"?: string;
};

/** Searchable select for long lists (employees, departments). Keyboard navigable via cmdk. */
export function Combobox({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Chọn…",
  searchPlaceholder = "Tìm kiếm…",
  emptyText = "Không có kết quả",
  disabled,
  onSearch,
  onOpenChange,
  isLoading = false,
  ...aria
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const selected = options.find((option) => option.value === value);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
    >
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          disabled={disabled}
          className={cn(fieldBase, "flex h-9 items-center justify-between gap-2 text-left")}
          {...aria}
        >
          <span className={cn("truncate", !selected && "text-muted-foreground/70")}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-64 p-0">
        <Command shouldFilter={!onSearch} className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
            <Command.Input
              placeholder={searchPlaceholder}
              onValueChange={onSearch}
              className="h-9 w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground/70"
            />
            {isLoading && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" aria-hidden />
            )}
          </div>
          <Command.List id={listId} className="max-h-64 overflow-y-auto p-1">
            <Command.Empty className="px-3 py-6 text-center text-xs text-muted-foreground">
              {emptyText}
            </Command.Empty>
            {options.map((option) => (
              <Command.Item
                key={option.value}
                value={`${option.label} ${option.hint ?? ""} ${option.value}`}
                onSelect={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs outline-none data-[selected=true]:bg-muted"
              >
                <Check
                  className={cn("h-3.5 w-3.5 text-primary", option.value !== value && "invisible")}
                  aria-hidden
                />
                <span className="flex-1 truncate">{option.label}</span>
                {option.hint && (
                  <span className="font-mono text-[11px] text-muted-foreground">{option.hint}</span>
                )}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
