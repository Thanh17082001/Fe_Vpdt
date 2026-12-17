"use client";
import { ROUTES } from "@/lib/constants/routes";

import { z } from "zod";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  ShieldAlert,
  Zap,
  KeyRound,
  QrCode,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { loginAction } from "../actions/auth-actions";
import { loginSchema } from "../types";

export function LoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [authMethod, setAuthMethod] = useState<"password" | "qr">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleQuickDemo = (role: "admin" | "staff") => {
    setAuthMethod("password");
    if (role === "admin") {
      setIdentifier("admin@eoffice.gov.vn");
      setPassword("Admin@123456");
      toast.info("Đã điền thông tin Quản trị viên Văn phòng");
    } else {
      setIdentifier("CB-001");
      setPassword("Canbo@2026");
      toast.info("Đã điền thông tin Cán bộ nghiệp vụ");
    }
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const payload = { identifier, password, rememberMe };
    const validation = loginSchema.safeParse(payload);

    if (!validation.success) {
      setErrors(z.flattenError(validation.error).fieldErrors);
      return;
    }

    startTransition(async () => {
      const result = await loginAction(payload);
      if (!result.success) {
        if (result.errors) {
          setErrors(result.errors);
        }
        toast.error(result.message || "Đăng nhập thất bại");
      } else {
        toast.success(result.message || "Đăng nhập thành công!");
        router.push(ROUTES.DASHBOARD.HOME);
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Đăng nhập</h1>
        <p className="text-xs text-muted-foreground">
          Chưa có hồ sơ cán bộ?{" "}
          <Link href={ROUTES.AUTH.REGISTER} className="font-semibold text-primary hover:underline">
            Đăng ký tài khoản mới
          </Link>
        </p>
      </div>

      {/* Method Switcher: Tài khoản vs Quét mã QR (Lark style) */}
      <div className="grid grid-cols-2 rounded-xl border border-border bg-muted p-1">
        <button
          type="button"
          onClick={() => setAuthMethod("password")}
          className={`cursor-pointer rounded-lg py-1.5 text-xs font-medium transition-all ${
            authMethod === "password"
              ? "bg-background font-semibold text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Tài khoản công vụ
        </button>
        <button
          type="button"
          onClick={() => setAuthMethod("qr")}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all ${
            authMethod === "qr"
              ? "bg-background font-semibold text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <QrCode className="h-3.5 w-3.5" />
          Quét mã QR
        </button>
      </div>

      {authMethod === "qr" ? (
        /* QR Code Login View */
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 text-center">
          <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-xl border border-border bg-white p-3 shadow-xs">
            <QrCode className="h-36 w-36 stroke-[1.5] text-zinc-900" />
          </div>
          <div className="space-y-1">
            <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-foreground">
              <Smartphone className="h-3.5 w-3.5 text-primary" />
              Mở App FLUX E-Office trên điện thoại
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Chọn biểu tượng quét mã ở góc trên để đăng nhập tức thì không cần mật khẩu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => toast.success("Đã làm mới mã QR bảo mật")}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-primary hover:underline"
          >
            <RefreshCw className="h-3 w-3" />
            Làm mới mã QR
          </button>
        </div>
      ) : (
        /* Password Login Form */
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Email công vụ / Mã cán bộ</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@eoffice.gov.vn hoặc CB-001"
                autoComplete="username"
                className={`h-10 w-full rounded-xl border bg-background pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                  errors.identifier ? "border-destructive" : "border-input"
                }`}
              />
            </div>
            {errors.identifier && (
              <p className="flex items-center gap-1 text-[11px] font-medium text-destructive">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                {errors.identifier[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">Mật khẩu</label>
              <button
                type="button"
                onClick={() =>
                  toast.info("Vui lòng liên hệ Quản trị viên đơn vị để cấp lại mật khẩu.")
                }
                className="cursor-pointer text-[11px] font-medium text-primary hover:underline"
              >
                Quên mật khẩu?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className={`h-10 w-full rounded-xl border bg-background pe-9 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                  errors.password ? "border-destructive" : "border-input"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="flex items-center gap-1 text-[11px] font-medium text-destructive">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                {errors.password[0]}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer select-none items-center gap-2 pt-0.5">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 cursor-pointer rounded border-input accent-primary"
            />
            <span className="text-[11px] text-muted-foreground">Ghi nhớ đăng nhập (30 ngày)</span>
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang xác thực...</span>
              </>
            ) : (
              <>
                <span>Đăng Nhập</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Divider */}
      <div className="relative py-0.5">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
          <span className="bg-background px-2.5 text-muted-foreground">Hoặc</span>
        </div>
      </div>

      {/* SSO + Quick Demo */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() =>
            toast.info("Tính năng xác thực qua USB Token / SSO Cơ quan đang được kết nối.")
          }
          className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card text-xs font-medium text-foreground transition-colors hover:bg-muted/60"
        >
          <KeyRound className="h-3.5 w-3.5 text-primary" />
          <span>Chữ ký số / SSO Cơ quan</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
            <Zap className="h-3 w-3 text-primary" />
            Demo:
          </span>
          <button
            type="button"
            onClick={() => handleQuickDemo("admin")}
            className="flex-1 cursor-pointer rounded-lg border border-border bg-muted/60 px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo("staff")}
            className="flex-1 cursor-pointer rounded-lg border border-border bg-muted/60 px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            Cán bộ (CB-001)
          </button>
        </div>
      </div>
    </div>
  );
}
