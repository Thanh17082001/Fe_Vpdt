"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isOrderedRange, RANGE_ORDER_MESSAGE, type AuditDayRange } from "../types";

type AuditDayRangeProps = {
  value: AuditDayRange;
  onChange: (next: AuditDayRange) => void;
  disabled?: boolean;
};

/**
 * "Từ ngày – Đến ngày" filter. A range in the wrong order is shown as an error and not applied,
 * so the list never loads with a filter that cannot match.
 */
export function AuditDayRangeFilter({ value, onChange, disabled }: AuditDayRangeProps) {
  const [draft, setDraft] = useState(value);
  const isValid = isOrderedRange(draft);

  const update = (patch: AuditDayRange) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (isOrderedRange(next)) onChange(next);
  };
  const clear = () => {
    setDraft({});
    onChange({});
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        {/* The pair stays on one line and shares a phone's width; the clear button may wrap. */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
          <DayInput
            label="Từ ngày"
            value={draft.from}
            max={draft.to}
            disabled={disabled}
            invalid={!isValid}
            onChange={(from) => update({ from })}
          />
          <span className="text-xs text-muted-foreground" aria-hidden>
            –
          </span>
          <DayInput
            label="Đến ngày"
            value={draft.to}
            min={draft.from}
            disabled={disabled}
            invalid={!isValid}
            onChange={(to) => update({ to })}
          />
        </div>
        {(draft.from || draft.to) && (
          <Button type="button" variant="ghost" size="sm" onClick={clear} disabled={disabled}>
            <X aria-hidden />
            Xoá ngày
          </Button>
        )}
      </div>
      {!isValid && (
        <p role="alert" className="text-[11px] text-destructive">
          {RANGE_ORDER_MESSAGE}
        </p>
      )}
    </div>
  );
}

type DayInputProps = {
  label: string;
  value?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  invalid: boolean;
  onChange: (value: string | undefined) => void;
};

function DayInput({ label, value, onChange, invalid, ...props }: DayInputProps) {
  return (
    <Input
      type="date"
      aria-label={label}
      title={label}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value || undefined)}
      aria-invalid={invalid || undefined}
      className="h-8 min-w-0 flex-1 text-xs sm:w-[9.5rem] sm:flex-none"
      {...props}
    />
  );
}
