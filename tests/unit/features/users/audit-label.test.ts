import { describe, expect, it } from "vitest";
import {
  assignedRoleName,
  auditEntryDetail,
  isWarningAuditAction,
  userAuditActionLabel,
} from "@/features/users/utils/audit-label";

const failedLogin = (after: unknown) => ({ action: "auth.login-failed", after });

describe("userAuditActionLabel", () => {
  it("uses the label of a known action", () => {
    expect(userAuditActionLabel("user.lock")).toBe("Khoá tài khoản");
    expect(userAuditActionLabel("auth.refresh-reuse")).toBe("Phát hiện phiên bị dùng lại");
  });

  it("falls back to the code for unknown actions", () => {
    expect(userAuditActionLabel("unknown.event")).toBe("unknown.event");
  });
});

describe("isWarningAuditAction", () => {
  it("flags failed logins and refresh-token reuse only", () => {
    expect(isWarningAuditAction("auth.login-failed")).toBe(true);
    expect(isWarningAuditAction("auth.refresh-reuse")).toBe(true);
    expect(isWarningAuditAction("auth.login")).toBe(false);
  });
});

describe("auditEntryDetail", () => {
  it("describes a wrong password with its attempt count", () => {
    expect(auditEntryDetail(failedLogin({ reason: "WRONG_PASSWORD", attempts: 3 }))).toBe(
      "Sai mật khẩu (lần thứ 3)",
    );
  });

  it("adds the lock when this attempt locked the account", () => {
    expect(
      auditEntryDetail(failedLogin({ reason: "WRONG_PASSWORD", attempts: 5, isLocked: true })),
    ).toBe("Sai mật khẩu (lần thứ 5) · Tài khoản bị khoá tạm");
  });

  it("labels the other reasons", () => {
    expect(auditEntryDetail(failedLogin({ reason: "TEMPORARILY_LOCKED" }))).toBe(
      "Đang bị khoá tạm do nhập sai nhiều lần",
    );
  });

  it("returns null for other actions or an unreadable payload", () => {
    expect(auditEntryDetail({ action: "auth.login", after: undefined })).toBeNull();
    expect(auditEntryDetail(failedLogin({ reason: "SOMETHING_NEW" }))).toBeNull();
    expect(auditEntryDetail(failedLogin(null))).toBeNull();
  });
});

describe("assignedRoleName", () => {
  it("names the role given or taken back", () => {
    const role = { role: { name: "Kế toán" } };
    expect(assignedRoleName({ action: "role-assignment.create", before: null, after: role })).toBe(
      "Kế toán",
    );
    expect(assignedRoleName({ action: "role-assignment.revoke", before: role, after: null })).toBe(
      "Kế toán",
    );
  });

  it("is null for other events", () => {
    expect(assignedRoleName({ action: "user.lock", before: null, after: null })).toBeNull();
  });
});
