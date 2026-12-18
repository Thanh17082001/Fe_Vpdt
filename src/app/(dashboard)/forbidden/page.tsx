import type { Metadata } from "next";
import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { StatusPage } from "@/components/feedback/status-page";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = { title: "Không có quyền truy cập" };

export default function ForbiddenPage() {
  return (
    <StatusPage
      icon={ShieldOff}
      title="Bạn không có quyền truy cập trang này"
      description="Nếu bạn cần quyền này cho công việc, hãy liên hệ quản trị viên để được cấp vai trò phù hợp."
    >
      <Button asChild variant="outline" size="sm">
        <Link href={ROUTES.DASHBOARD.HOME}>Về trang chủ</Link>
      </Button>
    </StatusPage>
  );
}
