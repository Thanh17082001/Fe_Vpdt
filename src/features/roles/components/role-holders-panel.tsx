import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/lib/constants/routes";
import type { Role } from "../types";

/**
 * Holder count with a link to the user list filtered by this role. The back end has no
 * "holders of a role" endpoint yet, so the list itself stays on the users screen.
 */
export function RoleHoldersPanel({ role }: { role: Role }) {
  return (
    <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Users className="size-5" aria-hidden />
      </span>
      <div className="flex-1 space-y-0.5">
        <p className="text-sm font-semibold">
          <span className="font-mono">{role.holderCount}</span> tài khoản đang giữ vai trò này
        </p>
        <p className="text-xs text-muted-foreground">
          Gán hoặc gỡ vai trò cho từng tài khoản trong màn hình Người dùng.
        </p>
      </div>
      <Button asChild variant="outline">
        <Link href={ROUTES.ADMIN.USERS.BY_ROLE(role.id)}>
          Xem danh sách
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </Card>
  );
}
