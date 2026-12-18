"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordInput } from "@/components/ui/password-input";
import { cn } from "@/lib/utils";
import { changePasswordAction } from "../actions/auth-actions";
import {
  changePasswordSchema,
  PASSWORD_POLICY_MESSAGE,
  type ChangePasswordFormData,
} from "../types";
import { PasswordStrengthBar } from "./password-strength";

type FieldErrors = Partial<Record<keyof ChangePasswordFormData, string[]>>;

const FIELDS = [
  { name: "currentPassword", label: "Mật khẩu hiện tại", autoComplete: "current-password" },
  {
    name: "newPassword",
    label: "Mật khẩu mới",
    autoComplete: "new-password",
    hint: PASSWORD_POLICY_MESSAGE,
  },
  { name: "confirmPassword", label: "Nhập lại mật khẩu mới", autoComplete: "new-password" },
] as const satisfies ReadonlyArray<{
  name: keyof ChangePasswordFormData;
  label: string;
  autoComplete: string;
  hint?: string;
}>;

type ChangePasswordFormProps = {
  /** Runs after the success toast: close the dialog, or leave the forced-change page. */
  onSuccess: () => void;
  /** Shows a "Huỷ" button next to submit (dialog layout); without it submit is full width. */
  onCancel?: () => void;
};

/** Current + new password form, shared by the account dialog and the forced-change page. */
export function ChangePasswordForm({ onSuccess, onCancel }: ChangePasswordFormProps) {
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [newPassword, setNewPassword] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = changePasswordSchema.safeParse(
      Object.fromEntries(FIELDS.map((field) => [field.name, form.get(field.name)])),
    );
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await changePasswordAction(parsed.data);
      if (!result.success) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      onSuccess();
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {FIELDS.map((field) => (
        <FormField
          key={field.name}
          id={field.name}
          label={field.label}
          required
          hint={"hint" in field ? field.hint : undefined}
          errors={errors[field.name]}
        >
          {(control) => (
            <div className="space-y-1">
              <PasswordInput
                {...control}
                name={field.name}
                autoComplete={field.autoComplete}
                className="h-10"
                onChange={
                  field.name === "newPassword"
                    ? (event) => setNewPassword(event.target.value)
                    : undefined
                }
              />
              {field.name === "newPassword" && <PasswordStrengthBar password={newPassword} />}
            </div>
          )}
        </FormField>
      ))}
      <div
        className={cn(
          "flex gap-2 pt-2",
          onCancel ? "mt-2 justify-end border-t border-border pt-4" : "flex-col",
        )}
      >
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
            Huỷ
          </Button>
        )}
        <Button type="submit" className={cn(!onCancel && "h-10 w-full")} isLoading={isPending}>
          Đổi mật khẩu
        </Button>
      </div>
    </form>
  );
}
