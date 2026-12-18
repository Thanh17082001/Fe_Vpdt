"use client";

import { useState, useTransition } from "react";
import { TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { grantableScopeTypes } from "@/lib/auth/permissions";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { useSession } from "@/providers/session-provider";
import type { Role } from "@/features/roles/types";
import { SCOPE_TYPE_LABEL, type ScopeType } from "@/types/session";
import { assignRoleAction } from "../actions/user-actions";
import { assignRoleSchema, SCOPE_ANCHOR, type AssignRoleData } from "../types";
import { anchorOptions, type OrgUnits } from "../utils/scope";
import { ScopeTypePicker } from "./scope-type-picker";

type FieldErrors = Partial<Record<keyof AssignRoleData, string[]>>;
type UserAssignRoleDialogProps = {
  open: boolean;
  userId: string;
  roles: Role[];
  units: OrgUnits;
  onClose: () => void;
};

export function UserAssignRoleDialog({ open, onClose, ...formProps }: UserAssignRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-xl">
        {open && <AssignForm {...formProps} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

type AssignFormProps = Omit<UserAssignRoleDialogProps, "open">;

function AssignForm({ userId, roles, units, onClose }: AssignFormProps) {
  const session = useSession();
  const grant = session?.grants[PERMISSIONS.User.AssignRole];
  const scopeTypes = grantableScopeTypes(grant);
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [roleId, setRoleId] = useState<string>();
  const [scopeType, setScopeType] = useState<ScopeType | undefined>(scopeTypes.at(-1));
  const [anchorId, setAnchorId] = useState<string>();
  const anchorLabel = scopeType && SCOPE_ANCHOR[scopeType] ? SCOPE_TYPE_LABEL[scopeType] : null;

  const handleScopeChange = (next: ScopeType) => {
    setScopeType(next);
    setAnchorId(undefined);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      roleId: roleId ?? "",
      scopeType,
      anchorId,
      validFrom: form.get("validFrom"),
      validTo: form.get("validTo"),
      note: form.get("note"),
    };
    const parsed = assignRoleSchema.safeParse(input);
    if (!parsed.success) return setErrors(z.flattenError(parsed.error).fieldErrors);
    setErrors({});
    startTransition(async () => {
      const result = await assignRoleAction(userId, input);
      if (!result.success) {
        setErrors(result.errors ?? {});
        return void toast.error(result.message);
      }
      toast.success(result.message);
      onClose();
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Giao vai trò</DialogTitle>
        <DialogDescription>
          Vai trò quyết định được làm gì; phạm vi quyết định trên dữ liệu của đơn vị nào. Bạn chỉ
          giao được trong phạm vi mình đang quản lý.
        </DialogDescription>
      </DialogHeader>
      <FormField id="assign-role" label="Vai trò" required errors={errors.roleId}>
        {(control) => (
          <Combobox
            {...control}
            value={roleId}
            onValueChange={setRoleId}
            placeholder="Chọn vai trò"
            searchPlaceholder="Tìm vai trò"
            options={roles.map((role) => ({ value: role.id, label: role.name, hint: role.code }))}
          />
        )}
      </FormField>
      <FormField id="assign-scope" label="Phạm vi dữ liệu" required errors={errors.scopeType}>
        {(control) => (
          <ScopeTypePicker
            {...control}
            value={scopeType}
            options={scopeTypes}
            onChange={handleScopeChange}
          />
        )}
      </FormField>
      {scopeType === "TENANT" && (
        <p className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          Phạm vi toàn tập đoàn cho phép xem và thao tác trên dữ liệu của mọi công ty. Chỉ giao khi
          thật cần.
        </p>
      )}
      {anchorLabel && scopeType && (
        <FormField
          id="assign-anchor"
          label={`${anchorLabel} áp dụng`}
          required
          errors={errors.anchorId}
        >
          {(control) => (
            <Combobox
              {...control}
              key={scopeType}
              value={anchorId}
              onValueChange={setAnchorId}
              placeholder={`Chọn ${anchorLabel.toLowerCase()}`}
              options={anchorOptions(scopeType, units, grant)}
            />
          )}
        </FormField>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="assign-from"
          label="Hiệu lực từ"
          errors={errors.validFrom}
          hint="Bỏ trống: có hiệu lực ngay"
        >
          {(control) => <Input {...control} name="validFrom" type="date" />}
        </FormField>
        <FormField
          id="assign-to"
          label="Hiệu lực đến"
          errors={errors.validTo}
          hint="Bỏ trống: không thời hạn"
        >
          {(control) => <Input {...control} name="validTo" type="date" />}
        </FormField>
      </div>
      <FormField id="assign-note" label="Ghi chú" errors={errors.note}>
        {(control) => <Textarea {...control} name="note" rows={2} maxLength={500} />}
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Huỷ
        </Button>
        <Button type="submit" isLoading={isPending}>
          Giao vai trò
        </Button>
      </DialogFooter>
    </form>
  );
}
