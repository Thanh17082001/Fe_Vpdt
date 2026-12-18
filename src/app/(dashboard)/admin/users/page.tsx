import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrganizationService } from "@/features/organization/services/organization-service";
import { RoleService } from "@/features/roles/services/role-service";
import { UserTable } from "@/features/users/components/user-table";
import { UserService } from "@/features/users/services/user-service";
import { USER_FILTER_KEYS } from "@/features/users/types";
import { hasPermission } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { toListQuery } from "@/lib/list-query";

export const metadata: Metadata = { title: "Người dùng" };

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const ROLE_FILTER_QUERY = { limit: 100, sort: "name:asc", status: "ACTIVE" } as const;

export default async function UsersPage({ searchParams }: PageProps) {
  const session = await requirePermission(PERMISSIONS.User.View);
  const query = toListQuery(await searchParams, USER_FILTER_KEYS);
  // Filter lists come from other modules; skipped (empty) when the user cannot read them.
  const [users, companies, roles] = await Promise.all([
    UserService.getAll(query),
    hasPermission(session, PERMISSIONS.Organization.View) ? OrganizationService.getCompanies() : [],
    hasPermission(session, PERMISSIONS.Role.View)
      ? RoleService.getAll(ROLE_FILTER_QUERY).then((r) => r.data)
      : [],
  ]);

  return (
    <>
      <PageHeader
        title="Người dùng"
        description="Tài khoản đăng nhập của nhân sự. Mỗi vai trò được giao kèm phạm vi dữ liệu: toàn tập đoàn, công ty, chi nhánh, phòng ban hoặc bản thân."
      />
      <UserTable
        users={users.data}
        pagination={users.pagination}
        companies={companies}
        roles={roles}
      />
    </>
  );
}
