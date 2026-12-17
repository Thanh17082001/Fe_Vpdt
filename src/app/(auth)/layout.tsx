import { Building2 } from "lucide-react";
import { AuthBranding } from "@/features/auth/components/auth-branding";
import { AuthThemeToggle } from "@/features/auth/components/auth-theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-background text-foreground lg:grid-cols-12">
      {/* Cột trái (60%): Mockup Bàn làm việc Văn phòng điện tử */}
      <AuthBranding />

      {/* Cột phải (40%): Form Đăng nhập / Đăng ký (tiện thao tác tay phải) */}
      <div className="flex flex-col justify-between bg-background p-6 sm:p-10 lg:col-span-5">
        {/* Top Bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-foreground">
              FLUX <span className="font-mono text-primary">E-OFFICE</span>
            </span>
          </div>
          <AuthThemeToggle />
        </header>

        {/* Center Form */}
        <main className="mx-auto my-auto w-full max-w-[440px] py-8">{children}</main>

        {/* Footer */}
        <footer className="text-center text-[11px] text-muted-foreground">
          © 2026 FLUX Enterprise E-Office • Bảo mật SSL 256-bit
        </footer>
      </div>
    </div>
  );
}
