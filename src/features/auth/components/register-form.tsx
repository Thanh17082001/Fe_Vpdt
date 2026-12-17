"use client";
import { ROUTES } from "@/lib/constants/routes";

import { z } from "zod";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building,
  BadgeCheck,
  IdCard,
  ArrowRight,
  Loader2,
  ShieldAlert,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { registerAction } from "../actions/auth-actions";
import { registerSchema, departments, roles } from "../types";
import { PasswordStrengthBar } from "./password-strength";
import { CustomSelect } from "./custom-select";

export function RegisterForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    staffCode: "",
    department: departments[0] as string,
    role: roles[0] as string,
    password: "",
    confirmPassword: "",
    agreeTerms: true,
  });

  const handleChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validation = registerSchema.safeParse(formData);
    if (!validation.success) {
      setErrors(z.flattenError(validation.error).fieldErrors);
      return;
    }

    startTransition(async () => {
      const result = await registerAction(formData);
      if (!result.success) {
        if (result.errors) {
          setErrors(result.errors);
        }
        toast.error(result.message || "Đăng ký không thành công");
      } else {
        toast.success(result.message || "Đăng ký hồ sơ thành công!");
        router.push(ROUTES.AUTH.LOGIN);
      }
    });
  };

  const handleFillDemo = () => {
    setFormData({
      fullName: "Nguyễn Minh Anh",
      email: "anh.nguyen@eoffice.gov.vn",
      staffCode: "CB-2026",
      department: departments[0],
      role: roles[2],
      password: "Canbo@2026",
      confirmPassword: "Canbo@2026",
      agreeTerms: true,
    });
    setErrors({});
    toast.info("Đã điền nhanh hồ sơ cán bộ mẫu");
  };

  const handleReset = () => {
    setFormData({
      fullName: "",
      email: "",
      staffCode: "",
      department: departments[0],
      role: roles[0],
      password: "",
      confirmPassword: "",
      agreeTerms: true,
    });
    setErrors({});
  };

  return (
    <div className="space-y-4">
      {/* Segmented Switcher */}
      <div className="grid grid-cols-2 rounded-2xl border border-black/[0.05] bg-black/[0.04] p-1 dark:border-white/[0.08] dark:bg-white/[0.06]">
        <Link
          href={ROUTES.AUTH.LOGIN}
          className="rounded-xl py-1.5 text-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Đăng nhập
        </Link>
        <div className="rounded-xl bg-white py-1.5 text-center text-xs font-semibold text-foreground shadow-sm dark:bg-zinc-800">
          Đăng ký cán bộ
        </div>
      </div>

      {/* Header + Quick Fill Toolbar */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="text-xl font-bold tracking-tight text-foreground">Tạo hồ sơ cán bộ</h1>
          <p className="text-xs text-muted-foreground">
            Khai báo định danh số để tiếp nhận & phê duyệt văn bản
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1 pt-0.5">
          <button
            type="button"
            onClick={handleFillDemo}
            title="Điền nhanh dữ liệu mẫu"
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-primary/25 bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/15"
          >
            <Sparkles className="h-3 w-3" />
            Mẫu
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Xóa trắng form"
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border bg-background p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-foreground">
              Họ và tên <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder="Nguyễn Văn An"
                className={`h-9 w-full rounded-xl border bg-white/60 pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:bg-zinc-950/50 ${
                  errors.fullName ? "border-destructive" : "border-black/10 dark:border-white/10"
                }`}
              />
            </div>
            {errors.fullName && (
              <p className="flex items-center gap-1 text-[10px] font-medium text-destructive">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                {errors.fullName[0]}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-foreground">
              Mã cán bộ <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <IdCard className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={formData.staffCode}
                onChange={(e) => handleChange("staffCode", e.target.value.toUpperCase())}
                placeholder="CB-8892"
                className={`h-9 w-full rounded-xl border bg-white/60 pe-3 ps-9 font-mono text-xs uppercase text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:bg-zinc-950/50 ${
                  errors.staffCode ? "border-destructive" : "border-black/10 dark:border-white/10"
                }`}
              />
            </div>
            {errors.staffCode && (
              <p className="flex items-center gap-1 text-[10px] font-medium text-destructive">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                {errors.staffCode[0]}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-foreground">
            Email công vụ <span className="text-destructive">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="an.nguyen@eoffice.gov.vn"
              className={`h-9 w-full rounded-xl border bg-white/60 pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:bg-zinc-950/50 ${
                errors.email ? "border-destructive" : "border-black/10 dark:border-white/10"
              }`}
            />
          </div>
          {errors.email && (
            <p className="flex items-center gap-1 text-[10px] font-medium text-destructive">
              <ShieldAlert className="h-3 w-3 shrink-0" />
              {errors.email[0]}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-foreground">Phòng ban</label>
            <CustomSelect
              value={formData.department}
              onChange={(val) => handleChange("department", val)}
              options={departments}
              icon={<Building className="h-3.5 w-3.5" />}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-foreground">Chức vụ</label>
            <CustomSelect
              value={formData.role}
              onChange={(val) => handleChange("role", val)}
              options={roles}
              icon={<BadgeCheck className="h-3.5 w-3.5" />}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-foreground">
              Mật khẩu <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="≥ 8 ký tự"
                className={`h-9 w-full rounded-xl border bg-white/60 pe-8 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:bg-zinc-950/50 ${
                  errors.password ? "border-destructive" : "border-black/10 dark:border-white/10"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-foreground">
              Xác nhận <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) => handleChange("confirmPassword", e.target.value)}
                placeholder="Nhập lại"
                className={`h-9 w-full rounded-xl border bg-white/60 pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:bg-zinc-950/50 ${
                  errors.confirmPassword
                    ? "border-destructive"
                    : "border-black/10 dark:border-white/10"
                }`}
              />
            </div>
          </div>
        </div>

        <PasswordStrengthBar password={formData.password} />
        {(errors.password || errors.confirmPassword) && (
          <p className="flex items-center gap-1 text-[10px] font-medium text-destructive">
            <ShieldAlert className="h-3 w-3 shrink-0" />
            {errors.password?.[0] || errors.confirmPassword?.[0]}
          </p>
        )}

        <label className="flex cursor-pointer select-none items-start gap-2 pt-0.5">
          <input
            type="checkbox"
            checked={formData.agreeTerms}
            onChange={(e) => handleChange("agreeTerms", e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer rounded border-input accent-primary"
          />
          <span className="text-[11px] leading-snug text-muted-foreground">
            Cam kết tuân thủ Quy chế An toàn thông tin & Bảo mật văn bản điện tử.
          </span>
        </label>
        {errors.agreeTerms && (
          <p className="text-[10px] font-medium text-destructive">{errors.agreeTerms[0]}</p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 disabled:opacity-50"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang khởi tạo...</span>
            </>
          ) : (
            <>
              <span>Hoàn Tất Đăng Ký</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
