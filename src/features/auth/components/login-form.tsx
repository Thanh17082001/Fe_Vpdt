"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { loginAction } from "../actions/auth-actions";
import { loginSchema, type LoginFormData } from "../types";

type LoginFormProps = {
  /** Already sanitized by the page: a same-origin path. */
  redirectTo: string;
  isSessionEnded: boolean;
};

type FieldErrors = Partial<Record<keyof LoginFormData, string[]>>;

export function LoginForm({ redirectTo, isSessionEnded }: LoginFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = { email: form.get("email"), password: form.get("password") };
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await loginAction(parsed.data);
      if (!result.success) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      router.replace(redirectTo);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Đăng nhập</h1>
        <p className="text-xs text-muted-foreground">
          Dùng tài khoản do quản trị viên cấp. Quên mật khẩu? Liên hệ bộ phận nhân sự.
        </p>
      </div>

      {isSessionEnded && (
        <p
          role="status"
          className="rounded-xl border border-border bg-muted px-3 py-2 text-xs text-muted-foreground"
        >
          Phiên đăng nhập đã kết thúc. Vui lòng đăng nhập lại.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField id="email" label="Email" required errors={errors.email}>
          {(control) => (
            <Input
              {...control}
              name="email"
              type="email"
              autoComplete="username"
              placeholder="VD: nguyen.van.an@congty.vn"
              className="h-10"
              autoFocus
            />
          )}
        </FormField>
        <FormField id="password" label="Mật khẩu" required errors={errors.password}>
          {(control) => (
            <PasswordInput
              {...control}
              name="password"
              autoComplete="current-password"
              className="h-10"
            />
          )}
        </FormField>
        <Button type="submit" className="h-10 w-full" isLoading={isPending}>
          Đăng nhập
        </Button>
      </form>
    </div>
  );
}
