"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { overlayClass, panelClass } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmLabel: React.ReactNode;
  /** Icon beside the title: red for destructive dialogs, amber otherwise. */
  icon?: LucideIcon;
  /** Red confirm button for irreversible or risky actions. */
  destructive?: boolean;
  isPending?: boolean;
  onConfirm: () => void;
};

/** Shared confirmation for risky actions (replaces `window.confirm`). */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  icon: Icon,
  destructive = false,
  isPending = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlayClass} />
        <AlertDialog.Content className={cn(panelClass, "max-w-md")}>
          <div className="flex gap-3">
            {Icon && (
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full",
                  destructive
                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                )}
              >
                <Icon className="size-5" aria-hidden />
              </span>
            )}
            <div className="space-y-1">
              <AlertDialog.Title className="text-base font-semibold">{title}</AlertDialog.Title>
              <AlertDialog.Description className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </AlertDialog.Description>
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <Button variant="outline" disabled={isPending}>
                Huỷ
              </Button>
            </AlertDialog.Cancel>
            <Button
              variant={destructive ? "destructive" : "default"}
              isLoading={isPending}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
