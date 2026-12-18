import type { LucideIcon } from "lucide-react";

type StatusPageProps = {
  icon: LucideIcon;
  /** Large code shown above the title, e.g. "404". */
  code?: string;
  title: string;
  description: string;
  /** Buttons or links below the text. */
  children?: React.ReactNode;
};

/** Full-width notice for pages that cannot show their content (403, 404). */
export function StatusPage({ icon: Icon, code, title, description, children }: StatusPageProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-24 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      {code && <p className="font-mono text-4xl font-bold tracking-tight text-primary">{code}</p>}
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="max-w-md text-xs text-muted-foreground">{description}</p>
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
