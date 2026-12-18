import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";
import { StatusPage } from "./status-page";

/**
 * 404 content, shared by the in-app page (sidebar kept) and the bare one for signed-out users.
 * Modules not built yet link here too, hence the wording.
 */
export function NotFoundState() {
  return (
    <StatusPage
      icon={Compass}
      code="404"
      title="Không tìm thấy trang"
      description="Trang bạn tìm không tồn tại, đã bị xoá hoặc tính năng này đang được phát triển."
    >
      <Button asChild size="sm">
        <Link href={ROUTES.DASHBOARD.HOME}>Về trang chủ</Link>
      </Button>
    </StatusPage>
  );
}
