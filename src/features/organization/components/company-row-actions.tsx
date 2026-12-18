"use client";

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CompanyRecord } from "../types/company";

type CompanyRowActionsProps = {
  company: CompanyRecord;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (company: CompanyRecord) => void;
  onDelete: (company: CompanyRecord) => void;
};

export function CompanyRowActions({
  company,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: CompanyRowActionsProps) {
  if (!canEdit && !canDelete) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Thao tác với ${company.name}`}>
          <MoreHorizontal aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {canEdit && (
          <DropdownMenuItem onSelect={() => onEdit(company)}>
            <Pencil aria-hidden />
            Sửa
          </DropdownMenuItem>
        )}
        {canEdit && canDelete && <DropdownMenuSeparator />}
        {canDelete && (
          <DropdownMenuItem destructive onSelect={() => onDelete(company)}>
            <Trash2 aria-hidden />
            Xoá
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
