"use client";

import { FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Select } from "@/components/ui/select";
import { useActorSearch } from "../hooks/use-actor-search";
import { AUDIT_ENTITIES, type AuditAction } from "../types";
import {
  AUDIT_ENTITY_LABEL,
  auditActionOptions,
  isAuditEntity,
  type AuditFilter,
  type SystemAuditQuery,
} from "../types/system";
import { hasAuditFilter } from "../utils/system-query";
import { AuditDayRangeFilter } from "./audit-day-range";

/** Select value for "no filter": the Select needs a non-empty value for every option. */
const ALL = "__all__";
const orAll = (value: string) => (value === ALL ? undefined : value);

export type AuditFilterPatch = { [K in keyof AuditFilter]?: string };

/** Every filter key set to "none", so one URL update clears them all. */
const CLEARED: Record<keyof AuditFilter, undefined> = {
  entity: undefined,
  action: undefined,
  actorId: undefined,
  companyId: undefined,
  search: undefined,
  from: undefined,
  to: undefined,
};

type SystemAuditFiltersProps = {
  query: SystemAuditQuery;
  /** Action catalog of the API, for the action picker. */
  actions: AuditAction[];
  /** Offered as a filter only when there is more than one to choose from. */
  companies: { id: string; name: string }[];
  /** The account in `actorId`, so the picker can show its name before any search. */
  actor: ComboboxOption | null;
  /** Searching accounts needs `User.View`; without it the actor filter is not offered. */
  canPickActor: boolean;
  disabled: boolean;
  onChange: (patch: AuditFilterPatch) => void;
};

/** Record type, action, company, actor and day range of the tenant-wide log. */
export function SystemAuditFilters({
  query,
  actor,
  canPickActor,
  ...props
}: SystemAuditFiltersProps) {
  const { disabled, onChange, companies } = props;
  const actors = useActorSearch(actor);
  const entityOptions = AUDIT_ENTITIES.map((value) => ({
    value,
    label: AUDIT_ENTITY_LABEL[value],
  }));

  // Actions differ per record type, so a new type always clears the action.
  const changeEntity = (value: string) =>
    onChange({ entity: isAuditEntity(value) ? value : undefined, action: undefined });

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
      <div className="grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap">
        <Select
          aria-label="Đối tượng"
          className="w-full lg:w-40"
          value={query.entity ?? ALL}
          onValueChange={changeEntity}
          disabled={disabled}
          options={[{ value: ALL, label: "Mọi đối tượng" }, ...entityOptions]}
        />
        <Select
          aria-label="Hành động"
          className="w-full lg:w-56"
          value={query.action ?? ALL}
          onValueChange={(value) => onChange({ action: orAll(value) })}
          disabled={disabled}
          options={[
            { value: ALL, label: "Mọi hành động" },
            ...auditActionOptions(query.entity, props.actions),
          ]}
        />
        {companies.length > 1 && (
          <Select
            aria-label="Công ty"
            className="w-full lg:w-52"
            value={query.companyId ?? ALL}
            onValueChange={(value) => onChange({ companyId: orAll(value) })}
            disabled={disabled}
            options={[
              { value: ALL, label: "Mọi công ty" },
              ...companies.map((company) => ({ value: company.id, label: company.name })),
            ]}
          />
        )}
        {canPickActor && (
          <div className="w-full lg:w-52">
            <Combobox
              aria-label="Người thực hiện"
              value={query.actorId ?? ALL}
              onValueChange={(value) => onChange({ actorId: orAll(value) })}
              onSearch={actors.search}
              onOpenChange={(open) => open && actors.search("")}
              isLoading={actors.isLoading}
              disabled={disabled}
              options={[{ value: ALL, label: "Mọi người thực hiện" }, ...actors.options]}
              placeholder="Mọi người thực hiện"
              searchPlaceholder="Tìm theo tên hoặc email"
              emptyText="Không có tài khoản phù hợp"
            />
          </div>
        )}
      </div>
      {/* Keyed by the applied days, so clearing all filters also empties the date inputs. */}
      <AuditDayRangeFilter
        key={`${query.from ?? ""}|${query.to ?? ""}`}
        value={{ from: query.from, to: query.to }}
        disabled={disabled}
        onChange={({ from, to }) => onChange({ from, to })}
      />
      {hasAuditFilter(query) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => onChange(CLEARED)}
        >
          <FilterX aria-hidden />
          Xoá bộ lọc
        </Button>
      )}
    </div>
  );
}
