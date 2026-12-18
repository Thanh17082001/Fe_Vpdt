import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const calloutVariants = cva(
  "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        info: "border-primary/25 bg-primary/10 text-foreground [&_svg]:text-primary",
        warning:
          "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 [&_svg]:text-amber-600 dark:[&_svg]:text-amber-400",
      },
    },
    defaultVariants: { tone: "info" },
  },
);

type CalloutProps = React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof calloutVariants>;

/** Inline notice for consequences the user must see before acting (not a toast). */
function Callout({ className, tone, children, ...props }: CalloutProps) {
  const Icon = tone === "warning" ? AlertTriangle : Info;
  return (
    <div className={cn(calloutVariants({ tone }), className)} {...props}>
      <Icon aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export { Callout, calloutVariants };
