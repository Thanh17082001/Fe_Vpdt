import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { OrganizationService } from "@/features/organization/services/organization-service";
import { RoleService } from "@/features/roles/services/role-service";
import { UserAssignmentsPanel } from "@/features/users/components/user-assignments-panel";
import { UserDetailActions } from "@/features/users/components/user-detail-actions";
import { UserFlagBadges } from "@/features/users/components/user-flag-badges";
import { UserDetailTabs, type UserDetailTab } from "@/features/users/components/user-detail-tabs";
import { UserGrantsPanel } from "@/features/users/components/user-grants-panel";
import { UserHistoryPanel } from "@/features/users/components/user-history-panel";
import { UserSessionsPanel } from "@/features/users/components/user-sessions-panel";
import { UserService } from "@/features/users/services/user-service";
import { FIRST_HISTORY_PAGE, USER_STATUS_LABEL, USER_STATUS_TONE } from "@/features/users/types";
import { userDisplayName } from "@/features/users/utils/user-columns";
import type { OrgUnits } from "@/features/users/utils/scope";
import { canSeeAudit, hasPermission } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import { formatDateTime } from "@/lib/utils";
import type { Session } from "@/types/session";

export const metadata: Metadata = { title: "Chi tiết người dùng" };

type PageProps = { params: Promise<{ id: string }> };

const ASSIGNABLE_ROLES_QUERY = { limit: 100, sort: "name:asc", status: "ACTIVE" } as const;
const NO_UNITS: OrgUnits = { companies: [], branches: [], departments: [] };

/** Org units name scopes and feed the assign dialog; empty when the viewer cannot read them. */
async function loadOrgUnits(session: Session): Promise<OrgUnits> {
  if (!hasPermission(session, PERMISSIONS.Organization.View)) return NO_UNITS;
  const [companies, branches, departments] = await Promise.all([
    OrganizationService.getCompanies(),
    OrganizationService.getBranches(),
    OrganizationService.getDepartments(),
  ]);
  return { companies, branches, departments };
}

export default async function UserDetailPage({ params }: PageProps) {
  const session = await requirePermission(PERMISSIONS.User.View);
  const { id } = await params;
  const user = await UserService.getById(id);
  if (!user) notFound();

  const can = (permission: Parameters<typeof hasPermission>[1]) =>
    hasPermission(session, permission);
  const canReadRoles = can(PERMISSIONS.Role.View);
  const [assignments, grants, units, groups, roles, sessions, history] = await Promise.all([
    UserService.getAssignments(id),
    UserService.getGrants(id),
    loadOrgUnits(session),
    canReadRoles ? RoleService.getCatalog() : [],
    canReadRoles && can(PERMISSIONS.User.AssignRole)
      ? RoleService.getAll(ASSIGNABLE_ROLES_QUERY).then((r) => r.data)
      : [],
    can(PERMISSIONS.UserSession.View) ? UserService.getSessions(id) : null,
    canSeeAudit(session) ? UserService.getHistory(id, FIRST_HISTORY_PAGE) : null,
  ]);

  const tabs: UserDetailTab[] = [
    {
      value: "roles",
      label: "Vai trò & phạm vi",
      content: (
        <UserAssignmentsPanel userId={id} assignments={assignments} roles={roles} units={units} />
      ),
    },
    {
      value: "grants",
      label: "Quyền thực tế",
      content: <UserGrantsPanel grants={grants} groups={groups} units={units} />,
    },
  ];
  if (sessions) {
    tabs.push({
      value: "sessions",
      label: "Phiên đăng nhập",
      content: <UserSessionsPanel userId={id} sessions={sessions} />,
    });
  }
  if (history)
    tabs.push({
      value: "history",
      label: "Nhật ký",
      content: <UserHistoryPanel userId={id} initial={history} />,
    });

  return (
    <>
      <PageHeader
        title={userDisplayName(user)}
        back={{ href: ROUTES.ADMIN.USERS.INDEX, label: "Người dùng" }}
        actions={<UserDetailActions user={user} />}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{user.email}</span>
          {user.employee && (
            <span>
              · <span className="font-mono">{user.employee.employeeCode}</span> ·{" "}
              {user.employee.department.name}, {user.employee.company.name}
            </span>
          )}
          <Badge tone={USER_STATUS_TONE[user.status]}>{USER_STATUS_LABEL[user.status]}</Badge>
          <UserFlagBadges user={user} />
          <span>· Đăng nhập gần nhất: {formatDateTime(user.lastLoginAt) || "chưa đăng nhập"}</span>
          <span>
            · Đổi mật khẩu gần nhất: {formatDateTime(user.passwordChangedAt) || "chưa đổi"}
          </span>
        </div>
      </PageHeader>
      <UserDetailTabs tabs={tabs} />
    </>
  );
}
