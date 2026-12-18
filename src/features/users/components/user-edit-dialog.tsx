"use client";

import { useState, useTransition } from "react";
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
import { updateUserAction } from "../actions/user-actions";
import { updateUserSchema, type UpdateUserData, type User } from "../types";
import { userDisplayName } from "../utils/user-columns";

type FieldErrors = Partial<Record<keyof UpdateUserData, string[]>>;
type UserEditDialogProps = { user: User | null; onClose: () => void };

export function UserEditDialog({ user, onClose }: UserEditDialogProps) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>{user && <EditForm initial={user} onClose={onClose} />}</DialogContent>
    </Dialog>
  );
}

function EditForm({ initial, onClose }: { initial: User; onClose: () => void }) {
  /** Replaced by the latest saved version when someone else edited the account meanwhile. */
  const [user, setUser] = useState(initial);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  const reloadLatest = (latest: User | null) => {
    if (!latest) return onClose();
    setUser(latest);
    setEmail(latest.email);
    setPhone(latest.phone ?? "");
    setErrors({});
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const input = { email, phone };
    const parsed = updateUserSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    startTransition(async () => {
      // Send the raw strings: the action parses them again, and the schema maps "" to null.
      const result = await updateUserAction(user.id, user.revision, input);
      if (result.success) {
        toast.success(`Đã cập nhật tài khoản ${userDisplayName(user)}.`);
        onClose();
        return;
      }
      toast.error(result.message);
      if (result.data) return reloadLatest(result.data.latest);
      setErrors(result.errors ?? {});
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <DialogHeader>
        <DialogTitle>Chỉnh sửa tài khoản</DialogTitle>
        <DialogDescription>
          Cập nhật email hoặc số điện thoại cho {userDisplayName(user)}.
        </DialogDescription>
      </DialogHeader>
      <FormField id="user-edit-email" label="Email" required errors={errors.email}>
        {(props) => (
          <Input
            {...props}
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.vn"
          />
        )}
      </FormField>
      <FormField
        id="user-edit-phone"
        label="Số điện thoại"
        hint="Để trống để xoá số điện thoại."
        errors={errors.phone}
      >
        {(props) => (
          <Input
            {...props}
            inputMode="tel"
            autoComplete="off"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0912345678"
          />
        )}
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
          Huỷ
        </Button>
        <Button type="submit" isLoading={isPending}>
          Lưu thay đổi
        </Button>
      </DialogFooter>
    </form>
  );
}
