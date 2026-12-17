import Image from "next/image";
import { CheckCircle2, FileSignature, Calendar, Sparkles, ShieldCheck } from "lucide-react";

export function AuthBranding() {
  return (
    <div className="relative hidden select-none flex-col justify-between overflow-hidden bg-[#f8fafc] p-10 dark:bg-zinc-950 lg:col-span-7 lg:flex xl:p-14">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-primary/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-[480px] w-[480px] rounded-full bg-violet-500/15 blur-[120px]" />

      {/* Top Tagline */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="shadow-2xs inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>FLUX E-Office • Văn phòng Không giấy tờ</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>ISO/IEC 27001</span>
        </div>
      </div>

      {/* Center 3D Team Illustration (Scaled for large screens) */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-3xl flex-col items-center space-y-6 text-center">
        <div className="relative flex w-full max-w-[600px] items-center justify-center xl:max-w-[660px]">
          <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-primary/20 via-violet-500/15 to-transparent blur-3xl" />

          <Image
            src="/images/eoffice-3d-team.jpg"
            width={1200}
            height={896}
            priority
            sizes="(min-width: 1280px) 660px, 600px"
            alt="Đội ngũ nhân viên văn phòng 3D FLUX E-Office"
            className="relative h-auto w-full rounded-3xl object-contain mix-blend-multiply drop-shadow-[0_20px_35px_rgba(0,0,0,0.08)] dark:opacity-95 dark:mix-blend-normal"
          />

          {/* Floating Badge Top-Left */}
          <div className="absolute -left-4 top-6 flex items-center gap-2.5 rounded-2xl border border-border/80 bg-background/85 px-3.5 py-2.5 shadow-lg backdrop-blur-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="text-left">
              <p className="text-[11px] font-bold text-foreground">99.4% Đúng hạn</p>
              <p className="text-[10px] text-muted-foreground">Xử lý công văn số</p>
            </div>
          </div>

          {/* Floating Badge Bottom-Right */}
          <div className="absolute -right-4 bottom-6 flex items-center gap-2.5 rounded-2xl border border-border/80 bg-background/85 px-3.5 py-2.5 shadow-lg backdrop-blur-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <FileSignature className="h-4 w-4" />
            </div>
            <div className="text-left">
              <p className="text-[11px] font-bold text-foreground">Ký số SHA-256</p>
              <p className="text-[10px] text-muted-foreground">Phê duyệt tức thì</p>
            </div>
          </div>
        </div>

        {/* Editorial Headline */}
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold leading-snug tracking-tight text-foreground xl:text-3xl">
            Điều hành công vụ thông minh, kết nối mọi phòng ban.
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground xl:text-sm">
            Hợp nhất văn bản đến/đi, ký duyệt điện tử và lịch họp trực tuyến trên một nền tảng duy
            nhất.
          </p>
        </div>

        {/* 3 Compact Stat Cards to balance wide screens */}
        <div className="grid w-full max-w-xl grid-cols-3 gap-4 pt-1">
          <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-center backdrop-blur-md">
            <p className="font-mono text-base font-bold text-foreground xl:text-lg">15,000+</p>
            <p className="text-[11px] text-muted-foreground">Văn bản / tháng</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-center backdrop-blur-md">
            <p className="font-mono text-base font-bold text-primary xl:text-lg">99.4%</p>
            <p className="text-[11px] text-muted-foreground">Xử lý đúng hạn</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-center backdrop-blur-md">
            <p className="font-mono text-base font-bold text-foreground xl:text-lg">120+</p>
            <p className="text-[11px] text-muted-foreground">Đơn vị kết nối</p>
          </div>
        </div>
      </div>

      {/* Bottom Feature Pills */}
      <div className="relative z-10 flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <FileSignature className="h-3.5 w-3.5 text-primary" />
          Ký số mọi lúc
        </span>
        <span>•</span>
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          Lịch họp đồng bộ
        </span>
        <span>•</span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
          SLA 99.99%
        </span>
      </div>
    </div>
  );
}
