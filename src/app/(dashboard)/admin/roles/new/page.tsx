import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrganizationService } from "@/features/organization/services/organization-service";
import { RoleForm } from "@/features/roles/components/role-form";
import { RoleService } from "@/features/roles/services/role-service";
import { requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = { title: "Thêm vai trò" };

export default async function NewRolePage() {
  await requirePermission(PERMISSIONS.Role.Create);
  const [groups, companies] = await Promise.all([
    RoleService.getCatalog(),
    OrganizationService.getCompanies(),
  ]);

  return (
    <>
      <PageHeader
        title="Thêm vai trò"
        back={{ href: ROUTES.ADMIN.ROLES.INDEX, label: "Vai trò" }}
      />
      <RoleForm groups={groups} companies={companies} readOnly={false} />
    </>
  );
}
