import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { FIRST_AUDIT_PAGE } from "@/features/audit/types";
import { OrganizationService } from "@/features/organization/services/organization-service";
import { RoleDetailActions } from "@/features/roles/components/role-detail-actions";
import { RoleForm } from "@/features/roles/components/role-form";
import { RoleService } from "@/features/roles/services/role-service";
import { ROLE_STATUS_LABEL } from "@/features/roles/types";
import { roleOwnerLabel } from "@/features/roles/utils/role-columns";
import { canSeeAudit, hasPermission } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";

type PageProps = { params: Promise<{ id: string }> };

// Shared by the metadata and the page so the role is fetched once per request.
const getRole = cache((id: string) => RoleService.getById(id));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const role = await getRole(id);
  return { title: role ? `Vai trò ${role.name}` : "Chi tiết vai trò" };
}

export default async function RoleDetailPage({ params }: PageProps) {
  const session = await requirePermission(PERMISSIONS.Role.View);
  const { id } = await params;
  const canClone = hasPermission(session, PERMISSIONS.Role.Create);
  const [role, groups, companies, history] = await Promise.all([
    getRole(id),
    RoleService.getCatalog(),
    canClone ? OrganizationService.getCompanies() : [],
    canSeeAudit(session) ? RoleService.getHistory(id, FIRST_AUDIT_PAGE) : null,
  ]);
  if (!role) notFound();

  return (
    <>
      <PageHeader
        title={role.name}
        back={{ href: ROUTES.ADMIN.ROLES.INDEX, label: "Vai trò" }}
        actions={<RoleDetailActions role={role} companies={companies} />}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <Badge tone={role.status === "ACTIVE" ? "success" : "neutral"}>
            {ROLE_STATUS_LABEL[role.status]}
          </Badge>
          {role.isSystem && <Badge tone="info">Mặc định</Badge>}
          <span className="font-mono">{role.code}</span>
          <span aria-hidden>·</span>
          <span>{roleOwnerLabel(role)}</span>
          <span aria-hidden>·</span>
          <Link
            href={ROUTES.ADMIN.USERS.BY_ROLE(role.id)}
            className="hover:text-primary hover:underline"
          >
            <span className="font-mono">{role.holderCount}</span> tài khoản đang giữ
          </Link>
        </div>
      </PageHeader>
      <RoleForm
        role={role}
        groups={groups}
        history={history}
        readOnly={!hasPermission(session, PERMISSIONS.Role.Update)}
      />
    </>
  );
}
