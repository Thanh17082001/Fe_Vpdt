import { Badge } from "@/components/ui/badge";
import type { PermissionGroup } from "@/features/roles/types";
import { hasAnyScope } from "@/lib/auth/permissions";
import type { UserGrants } from "../types";
import { resolvedScopeLabel, type OrgUnits } from "../utils/scope";

type UserGrantsPanelProps = { grants: UserGrants; groups: PermissionGroup[]; units: OrgUnits };

/** Without `Role.View` the catalog is not readable: group the raw keys by their module prefix. */
function groupsFromKeys(keys: string[]): PermissionGroup[] {
  const byModule = new Map<string, PermissionGroup>();
  for (const key of keys) {
    const moduleKey = key.split(".")[0] ?? key;
    const group = byModule.get(moduleKey) ?? {
      module: moduleKey,
      moduleLabel: moduleKey,
      permissions: [],
    };
    group.permissions.push({
      key,
      module: moduleKey,
      moduleLabel: moduleKey,
      description: key,
      isSensitive: false,
    });
    byModule.set(moduleKey, group);
  }
  return [...byModule.values()];
}

/** Effective permissions merged over every active assignment, grouped by module as in the catalog. */
export function UserGrantsPanel({ grants, groups, units }: UserGrantsPanelProps) {
  const catalog = groups.length > 0 ? groups : groupsFromKeys(Object.keys(grants));
  const held = catalog
    .map((group) => ({
      ...group,
      permissions: group.permissions.filter((p) => hasAnyScope(grants[p.key])),
    }))
    .filter((group) => group.permissions.length > 0);

  if (held.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
        Tài khoản chưa có quyền nào đang hiệu lực.
      </p>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {held.map((group) => (
        <section key={group.module} className="rounded-xl border border-border bg-card">
          <h3 className="border-b border-border px-3 py-2 text-xs font-semibold">
            {group.moduleLabel}
          </h3>
          <ul className="divide-y divide-border">
            {group.permissions.map((permission) => {
              const scope = grants[permission.key];
              return (
                <li key={permission.key} className="space-y-0.5 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span>{permission.description}</span>
                    {permission.isSensitive && <Badge tone="warning">Nhạy cảm</Badge>}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    <span className="font-mono">{permission.key}</span>
                    {scope && <> · {resolvedScopeLabel(scope, units)}</>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
