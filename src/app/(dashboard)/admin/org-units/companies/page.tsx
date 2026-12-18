import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CompanyTable } from "@/features/organization/components/company-table";
import { CompanyService } from "@/features/organization/services/company-service";
import { COMPANY_FILTER_KEYS } from "@/features/organization/types/company";
import { requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { toListQuery } from "@/lib/list-query";

export const metadata: Metadata = { title: "Công ty" };

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CompaniesPage({ searchParams }: PageProps) {
  await requirePermission(PERMISSIONS.Organization.View);
  const query = toListQuery(await searchParams, COMPANY_FILTER_KEYS);
  const companies = await CompanyService.getAll(query);

  return (
    <>
      <PageHeader
        title="Quản lý công ty"
        description="Các công ty thành viên trong phạm vi bạn được giao."
      />
      <CompanyTable companies={companies.data} pagination={companies.pagination} />
    </>
  );
}
