import { Building2 } from "lucide-react";

export function SidebarBrand() {
  return (
    <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-6">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
        <Building2 className="h-5 w-5" aria-hidden />
      </div>
      <span className="text-sm font-bold tracking-tight text-foreground">
        E-<span className="font-mono text-primary">OFFICE</span>
      </span>
    </div>
  );
}
