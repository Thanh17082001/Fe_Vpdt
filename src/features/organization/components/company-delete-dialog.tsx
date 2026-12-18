"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { deleteCompanyAction } from "../actions/company-actions";
import type { CompanyRecord } from "../types/company";

type CompanyDeleteDialogProps = { company: CompanyRecord | null; onClose: () => void };

/** Lists what still hangs off the company. The API re-checks, including roles not counted here. */
function describeDependents(company: CompanyRecord): string {
  const { branches, departments, employees } = company._count;
  const parts = [
    branches > 0 && `${branches} chi nhánh`,
    departments > 0 && `${departments} phòng ban`,
    employees > 0 && `${employees} nhân sự`,
  ].filter(Boolean);
  if (parts.length === 0) {
    return `Công ty "${company.name}" sẽ bị xoá. Mã ${company.code} có thể dùng lại sau khi xoá.`;
  }
  return `Công ty "${company.name}" còn ${parts.join(", ")}. Hãy chuyển hoặc xoá các dữ liệu này trước, nếu không hệ thống sẽ từ chối.`;
}

export function CompanyDeleteDialog({ company, onClose }: CompanyDeleteDialogProps) {
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    if (!company) return;
    startTransition(async () => {
      const result = await deleteCompanyAction(company.id);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      onClose();
    });
  };

  return (
    <ConfirmDialog
      open={company !== null}
      onOpenChange={(open) => !open && onClose()}
      title="Xoá công ty?"
      description={company ? describeDependents(company) : ""}
      confirmLabel="Xoá công ty"
      destructive
      isPending={isPending}
      onConfirm={handleConfirm}
    />
  );
}
