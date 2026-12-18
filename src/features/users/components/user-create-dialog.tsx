"use client";

import { useEffect, useState, useTransition } from "react";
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
import { Input } from "@/components/ui/input";
import { createUserAction } from "../actions/user-actions";
import { useAccountlessEmployeeSearch } from "../hooks/use-accountless-employee-search";
import { createUserSchema, type CreateUserData } from "../types";
import { TemporaryPasswordDialog } from "./temporary-password-dialog";

type FieldErrors = Partial<Record<keyof CreateUserData, string[]>>;
type UserCreateDialogProps = { open: boolean; onClose: () => void };

export function UserCreateDialog({ open, onClose }: UserCreateDialogProps) {
  const [issued, setIssued] = useState<{ password: string; accountLabel: string } | null>(null);
  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
        <DialogContent>
          {open && (
            <CreateForm
              onClose={onClose}
              onCreated={(password, accountLabel) => {
                onClose();
                setIssued({ password, accountLabel });
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <TemporaryPasswordDialog
        password={issued?.password ?? null}
        accountLabel={issued?.accountLabel ?? ""}
        onClose={() => setIssued(null)}
      />
    </>
  );
}

type CreateFormProps = {
  onClose: () => void;
  onCreated: (password: string, accountLabel: string) => void;
};

function CreateForm({ onClose, onCreated }: CreateFormProps) {
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [employeeId, setEmployeeId] = useState<string>();
  const { employees, isLoading, search } = useAccountlessEmployeeSearch();
  const selected = employees.find((employee) => employee.id === employeeId);

  useEffect(() => {
    search("");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load the first page once, when the dialog opens
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      employeeId: employeeId ?? "",
      email: form.get("email"),
      phone: form.get("phone"),
    };
    const parsed = createUserSchema.safeParse(input);
    if (!parsed.success) return setErrors(z.flattenError(parsed.error).fieldErrors);
    setErrors({});
    startTransition(async () => {
      const result = await createUserAction(input);
      if (!result.success || !result.data) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      onCreated(result.data.temporaryPassword, selected?.fullName ?? "người dùng");
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Tạo tài khoản</DialogTitle>
        <DialogDescription>
          Mỗi nhân sự có một tài khoản. Tài khoản mới nhận vai trò Nhân viên (phạm vi bản thân);
          giao thêm vai trò ở trang chi tiết.
        </DialogDescription>
      </DialogHeader>
      <FormField id="user-employee" label="Nhân sự" required errors={errors.employeeId}>
        {(control) => (
          <Combobox
            {...control}
            value={employeeId}
            onValueChange={setEmployeeId}
            onSearch={search}
            isLoading={isLoading}
            placeholder="Chọn nhân sự chưa có tài khoản"
            searchPlaceholder="Tìm theo tên hoặc mã nhân sự"
            emptyText="Không có nhân sự phù hợp chưa có tài khoản"
            options={employees.map((employee) => ({
              value: employee.id,
              label: `${employee.fullName} · ${employee.department.name}`,
              hint: employee.employeeCode,
            }))}
          />
        )}
      </FormField>
      <FormField
        id="user-email"
        label="Email đăng nhập"
        errors={errors.email}
        hint={
          selected?.email
            ? `Bỏ trống để dùng ${selected.email}`
            : "Bắt buộc nếu nhân sự chưa có email"
        }
      >
        {(control) => (
          <Input {...control} key={employeeId} name="email" type="email" autoComplete="off" />
        )}
      </FormField>
      <FormField id="user-phone" label="Số điện thoại" errors={errors.phone}>
        {(control) => <Input {...control} name="phone" inputMode="tel" autoComplete="off" />}
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Huỷ
        </Button>
        <Button type="submit" isLoading={isPending}>
          Tạo tài khoản
        </Button>
      </DialogFooter>
    </form>
  );
}
