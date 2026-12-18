"use client";

import { cn } from "@/lib/utils";
import { SCOPE_TYPE_LABEL, type ScopeType } from "@/types/session";

const SCOPE_TYPE_HINT: Record<ScopeType, string> = {
  TENANT: "Mọi công ty, chi nhánh, phòng ban",
  COMPANY: "Toàn bộ một công ty",
  BRANCH: "Một chi nhánh",
  DEPARTMENT: "Chỉ một phòng ban",
  DEPARTMENT_TREE: "Một phòng ban và các phòng con",
  SELF: "Chỉ dữ liệu của chính người này",
};

type ScopeTypePickerProps = {
  id: string;
  value: ScopeType | undefined;
  options: ScopeType[];
  onChange: (value: ScopeType) => void;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
};

/** Radio cards; only the scope types the current user may grant are offered. */
export function ScopeTypePicker({ id, value, options, onChange, ...aria }: ScopeTypePickerProps) {
  if (options.length === 0) {
    return <p className="text-xs text-muted-foreground">Bạn không có quyền giao vai trò.</p>;
  }
  return (
    <div id={id} role="radiogroup" className="grid gap-2 sm:grid-cols-2" {...aria}>
      {options.map((type) => (
        <label
          key={type}
          className={cn(
            "flex cursor-pointer flex-col gap-0.5 rounded-xl border border-border p-3 transition-colors hover:bg-muted",
            "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
            value === type && "border-primary bg-primary/5",
          )}
        >
          <input
            type="radio"
            name="scopeType"
            value={type}
            checked={value === type}
            onChange={() => onChange(type)}
            className="sr-only"
          />
          <span className="text-xs font-semibold">{SCOPE_TYPE_LABEL[type]}</span>
          <span className="text-[11px] text-muted-foreground">{SCOPE_TYPE_HINT[type]}</span>
        </label>
      ))}
    </div>
  );
}
