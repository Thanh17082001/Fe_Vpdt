import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import type { User } from "../types";
import { isTemporarilyLocked } from "../utils/account-actions";

/** Account conditions shown next to the status: temporary lock, pending temporary password. */
export function UserFlagBadges({
  user,
}: {
  user: Pick<User, "status" | "lockedUntil" | "mustChangePassword">;
}) {
  return (
    <>
      {isTemporarilyLocked(user) && (
        <Badge tone="danger" title="Nhập sai mật khẩu quá số lần cho phép">
          Khoá tạm đến {formatDateTime(user.lockedUntil)}
        </Badge>
      )}
      {user.mustChangePassword && <Badge tone="warning">Chưa đổi mật khẩu tạm</Badge>}
    </>
  );
}
