"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Company } from "@/features/organization/types";
import { ROUTES } from "@/lib/constants/routes";
import { cloneRoleAction } from "../actions/role-actions";
import { roleCloneSchema, SHARED_ROLE_VALUE, type Role, type RoleCloneData } from "../types";
import { roleOwnerOptions } from "../utils/company-options";

type RoleCloneDialogProps = { role: Role | null; companies: Company[]; onClose: () => void };
type FieldErrors = Partial<Record<keyof RoleCloneData, string[]>>;

/** Copies a role's permissions into a new role; keyed by role so its form state resets. */
export function RoleCloneDialog({ role, companies, onClose }: RoleCloneDialogProps) {
  return (
    <Dialog open={role !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {role && <CloneForm key={role.id} role={role} companies={companies} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function CloneForm({
  role,
  companies,
  onClose,
}: {
  role: Role;
  companies: Company[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [companyId, setCompanyId] = useState(role.companyId ?? SHARED_ROLE_VALUE);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = { code: form.get("code"), name: form.get("name"), companyId };
    const parsed = roleCloneSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await cloneRoleAction(role.id, input);
      if (!result.success || !result.data) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      onClose();
      router.push(ROUTES.ADMIN.ROLES.DETAILS(result.data.id));
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Nhân bản vai trò</DialogTitle>
        <DialogDescription>
          Tạo vai trò mới với {role.permissionCount} quyền của &quot;{role.name}&quot;, rồi chỉnh
          sửa tiếp.
        </DialogDescription>
      </DialogHeader>
      <FormField id="clone-code" label="Mã vai trò" required errors={errors.code}>
        {(control) => (
          <Input
            {...control}
            name="code"
            defaultValue={`${role.code}_COPY`}
            className="font-mono uppercase"
          />
        )}
      </FormField>
      <FormField id="clone-name" label="Tên vai trò" required errors={errors.name}>
        {(control) => <Input {...control} name="name" defaultValue={`${role.name} (bản sao)`} />}
      </FormField>
      <FormField id="clone-company" label="Phạm vi sử dụng" errors={errors.companyId}>
        {(control) => (
          <Select
            {...control}
            value={companyId}
            onValueChange={setCompanyId}
            options={roleOwnerOptions(companies)}
          />
        )}
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Huỷ
        </Button>
        <Button type="submit" isLoading={isPending}>
          Nhân bản
        </Button>
      </DialogFooter>
    </form>
  );
}
