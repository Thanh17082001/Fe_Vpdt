import { Callout } from "@/components/ui/callout";

type RolePermissionNoticeProps = {
  isLocked: boolean;
  /** Accounts that get a permission change at once; 0 shows nothing. */
  affectedHolders: number;
};

/** What editing this role's permissions means, shown above the matrix. */
export function RolePermissionNotice({ isLocked, affectedHolders }: RolePermissionNoticeProps) {
  if (isLocked) {
    return (
      <Callout>Vai trò Quản trị hệ thống luôn có toàn bộ quyền và không thể thay đổi.</Callout>
    );
  }
  if (affectedHolders === 0) return null;
  return (
    <Callout tone="warning">
      Thay đổi quyền áp dụng ngay cho <strong>{affectedHolders} tài khoản</strong> đang giữ vai trò
      này.
    </Callout>
  );
}
