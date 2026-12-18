import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SystemAuditLog } from "@/features/audit/components/system-audit-log";
import { AuditService } from "@/features/audit/services/audit-service";
import { toActorOption } from "@/features/audit/utils/actor-option";
import { toAuditLogQuery, toSystemAuditQuery } from "@/features/audit/utils/system-query";
import { OrganizationService } from "@/features/organization/services/organization-service";
import { RoleService } from "@/features/roles/services/role-service";
import { UserService } from "@/features/users/services/user-service";
import { canExportAudit, hasPermission } from "@/lib/auth/permissions";
import { requireAuditView } from "@/lib/auth/session";
import { PERMISSIONS, type PermissionKey } from "@/lib/constants/permissions";

export const metadata: Metadata = { title: "Nhật ký hệ thống" };

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AuditLogsPage({ searchParams }: PageProps) {
  const session = await requireAuditView();
  const query = toSystemAuditQuery(await searchParams);
  const can = (permission: PermissionKey) => hasPermission(session, permission);
  // Company names, the permission catalog and the actor come from other modules; each is skipped
  // when the viewer cannot read that module, and the log then shows what its rows carry.
  const [history, actions, companies, permissionGroups, actor] = await Promise.all([
    AuditService.list(toAuditLogQuery(query)),
    AuditService.listActions(),
    can(PERMISSIONS.Organization.View) ? OrganizationService.getCompanies() : [],
    can(PERMISSIONS.Role.View) ? RoleService.getCatalog() : [],
    query.actorId && can(PERMISSIONS.User.View) ? UserService.getById(query.actorId) : null,
  ]);

  return (
    <>
      <PageHeader
        title="Nhật ký hệ thống"
        description="Ai đã làm gì, lúc nào: đăng nhập, thay đổi tài khoản, vai trò và cơ cấu tổ chức. Nhật ký chỉ để xem, không sửa hay xoá được."
      />
      <SystemAuditLog
        history={history}
        query={query}
        actions={actions}
        companies={companies}
        actor={actor ? toActorOption(actor) : null}
        canPickActor={can(PERMISSIONS.User.View)}
        canExport={canExportAudit(session)}
        permissionGroups={permissionGroups}
      />
    </>
  );
}
