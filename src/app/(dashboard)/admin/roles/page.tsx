import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrganizationService } from "@/features/organization/services/organization-service";
import { RoleTable } from "@/features/roles/components/role-table";
import { RoleService } from "@/features/roles/services/role-service";
import { ROLE_FILTER_KEYS } from "@/features/roles/types";
import { requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { toListQuery } from "@/lib/list-query";

export const metadata: Metadata = { title: "Vai trò" };

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function RolesPage({ searchParams }: PageProps) {
  await requirePermission(PERMISSIONS.Role.View);
  const query = toListQuery(await searchParams, ROLE_FILTER_KEYS);
  const [roles, companies] = await Promise.all([
    RoleService.getAll(query),
    OrganizationService.getCompanies(),
  ]);

  return (
    <>
      <PageHeader
        title="Vai trò"
        description="Mỗi vai trò là một bộ quyền. Giao vai trò cho người dùng kèm phạm vi dữ liệu ở trang Người dùng."
      />
      <RoleTable roles={roles.data} pagination={roles.pagination} companies={companies} />
    </>
  );
}
