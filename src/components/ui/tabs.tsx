"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { type OverflowEdges, useOverflowEdges } from "@/hooks/use-overflow-edges";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

/** Fades the side(s) that still hide tabs: the scrollbar is hidden, so this is the only hint. */
const FADE_CLASS: Record<string, string> = {
  end: "[mask-image:linear-gradient(to_right,black_calc(100%-28px),transparent)]",
  start: "[mask-image:linear-gradient(to_left,black_calc(100%-28px),transparent)]",
  both: "[mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)]",
};

function fadeKey({ start, end }: OverflowEdges): string | null {
  if (start && end) return "both";
  if (end) return "end";
  return start ? "start" : null;
}

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const { ref: overflowRef, edges } = useOverflowEdges<HTMLDivElement>();
  // Both refs must stay stable, or React detaches/reattaches the node on every render.
  const setRefs = React.useCallback(
    (element: HTMLDivElement | null) => {
      overflowRef(element);
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    },
    [overflowRef, ref],
  );
  const fade = fadeKey(edges);
  return (
    <TabsPrimitive.List
      ref={setRefs}
      className={cn(
        "inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-muted p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        fade && FADE_CLASS[fade],
        className,
      )}
      {...props}
    />
  );
});
TabsList.displayName = "TabsList";

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, onFocus, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    // On narrow screens the list scrolls sideways: keep the chosen tab fully in view.
    onFocus={(event) => {
      event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
      onFocus?.(event);
    }}
    className={cn(
      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-background data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-xs [&_svg]:size-3.5",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mt-4 focus-visible:outline-none", className)}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
