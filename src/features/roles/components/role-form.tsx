"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import type { AuditEntry } from "@/features/audit/types";
import type { Company } from "@/features/organization/types";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import type { Paginated } from "@/types/api";
import { useRoleFormSubmit } from "../hooks/use-role-form-submit";
import {
  LOCKED_ROLE_CODE,
  SHARED_ROLE_VALUE,
  type PermissionGroup,
  type RoleDetail,
} from "../types";
import { diffKeys } from "../utils/permission-matrix";
import { isRoleStatusLocked } from "../utils/role-patch";
import { PermissionMatrix } from "./permission-matrix";
import { RoleDeactivateDialog } from "./role-deactivate-dialog";
import { RoleDetailTabs } from "./role-detail-tabs";
import { RoleFormFooter } from "./role-form-footer";
import { RoleInfoFields } from "./role-info-fields";
import { RoleInfoView } from "./role-info-view";
import { RolePermissionNotice } from "./role-permission-notice";

type RoleFormProps = {
  role?: RoleDetail;
  groups: PermissionGroup[];
  /** Owner choices; only needed when creating (the owner is fixed afterwards). */
  companies?: Company[];
  /** First page of the role's audit trail; `null` hides the history tab. */
  history?: Paginated<AuditEntry> | null;
  readOnly: boolean;
};

/** Only named fields are role data; the permission search box is not. */
const isNamedField = (target: EventTarget) =>
  (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
  target.name !== "";

export function RoleForm({
  role,
  groups,
  companies = [],
  history = null,
  readOnly,
}: RoleFormProps) {
  const [tab, setTab] = useState("info");
  const [isDirty, setIsDirty] = useState(false);
  const [companyId, setCompanyId] = useState(SHARED_ROLE_VALUE);
  const [status, setStatus] = useState(role?.status ?? "ACTIVE");
  const initialKeys = useMemo(() => new Set(role?.permissionKeys), [role]);
  const [keys, setKeys] = useState<Set<string>>(() => new Set(initialKeys));
  const { isPending, errors, submit, deactivation } = useRoleFormSubmit({
    role,
    onInvalidInfo: () => setTab("info"),
    onSaved: () => setIsDirty(false),
  });
  useUnsavedChangesWarning(isDirty && !isPending);

  const isLocked = role?.code === LOCKED_ROLE_CODE;
  const total = groups.reduce((sum, group) => sum + group.permissions.length, 0);
  const diff = diffKeys(initialKeys, keys);
  const markDirty =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setIsDirty(true);
    };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      code: role?.code ?? form.get("code"),
      name: form.get("name"),
      description: form.get("description"),
      companyId,
      status,
      permissionKeys: [...keys],
    };
    submit(input, diff.added + diff.removed > 0);
  };

  const mainContent = (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-4 border-b border-border pb-3">
          <h2 className="text-sm font-semibold text-foreground">Thông tin vai trò</h2>
        </div>
        {readOnly && role ? (
          <RoleInfoView role={role} />
        ) : (
          <RoleInfoFields
            role={role}
            companies={companies}
            companyId={companyId}
            onCompanyChange={markDirty(setCompanyId)}
            status={status}
            onStatusChange={markDirty(setStatus)}
            isStatusLocked={role ? isRoleStatusLocked(role) : false}
            errors={errors}
          />
        )}
      </Card>

      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-semibold text-foreground">Thiết lập quyền cho vai trò</h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
            {keys.size}/{total}
          </span>
        </div>
        <RolePermissionNotice
          isLocked={isLocked}
          affectedHolders={readOnly ? 0 : (role?.holderCount ?? 0)}
        />
        <PermissionMatrix
          groups={groups}
          selected={keys}
          onChange={markDirty(setKeys)}
          disabled={readOnly || isLocked}
        />
      </Card>
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      onChange={(event) => isNamedField(event.target) && setIsDirty(true)}
      noValidate
      className="space-y-6"
    >
      {role ? (
        <RoleDetailTabs
          role={role}
          groups={groups}
          history={history}
          tab={tab}
          onTabChange={setTab}
        >
          {mainContent}
        </RoleDetailTabs>
      ) : (
        mainContent
      )}

      {/* Holders and history have nothing to save: the bar belongs to the editor tab only. */}
      {!readOnly && (!role || tab === "info") && (
        <RoleFormFooter
          isEditing={Boolean(role)}
          isDirty={isDirty}
          isPending={isPending}
          added={diff.added}
          removed={diff.removed}
          affectedHolders={role?.holderCount ?? 0}
        />
      )}
      {role && (
        <RoleDeactivateDialog
          open={deactivation.open}
          roleName={role.name}
          holderCount={role.holderCount}
          isPending={isPending}
          onConfirm={deactivation.confirm}
          onCancel={deactivation.cancel}
        />
      )}
    </form>
  );
}
