import { describe, expect, it } from "vitest";
import { auditActionOptions, auditFilterSchema } from "@/features/audit/types/system";
import {
  auditFilterOf,
  hasAuditFilter,
  toAuditLogQuery,
  toSystemAuditQuery,
} from "@/features/audit/utils/system-query";

const ACTOR = "01a2833a-08c3-723e-8c28-9fb00eed43fd";

describe("toSystemAuditQuery", () => {
  it("defaults to the first page of 20 with no filter", () => {
    expect(toSystemAuditQuery({})).toEqual({ page: 1, limit: 20 });
  });

  it("keeps valid filters", () => {
    expect(
      toSystemAuditQuery({
        entity: "Role",
        action: "role.delete",
        actorId: ACTOR,
        from: "2026-12-01",
        to: "2026-12-18",
        page: "3",
        limit: "50",
      }),
    ).toEqual({
      page: 3,
      limit: 50,
      entity: "Role",
      action: "role.delete",
      actorId: ACTOR,
      from: "2026-12-01",
      to: "2026-12-18",
    });
  });

  it("drops values the screen cannot produce", () => {
    const query = toSystemAuditQuery({
      entity: "Invoice",
      action: "drop table;",
      actorId: "not-an-id",
      from: "18/12/2026",
      page: "-1",
      limit: "500",
    });
    expect(query).toEqual({ page: 1, limit: 20 });
  });

  it("drops an action that belongs to another record type", () => {
    expect(toSystemAuditQuery({ entity: "Role", action: "auth." }).action).toBeUndefined();
    expect(toSystemAuditQuery({ action: "auth." }).action).toBe("auth.");
  });

  it("drops a reversed day range", () => {
    const query = toSystemAuditQuery({ from: "2026-12-18", to: "2026-12-01" });
    expect(query.from).toBeUndefined();
    expect(query.to).toBeUndefined();
  });
});

describe("toAuditLogQuery", () => {
  it("turns days into Vietnam-day instants and keeps the rest", () => {
    expect(
      toAuditLogQuery({ page: 2, limit: 20, entity: "User", from: "2026-12-18", to: "2026-12-18" }),
    ).toEqual({
      page: 2,
      limit: 20,
      entity: "User",
      from: "2026-12-18T00:00:00.000+07:00",
      to: "2026-12-18T23:59:59.999+07:00",
    });
  });
});

describe("hasAuditFilter", () => {
  it("ignores paging", () => {
    expect(hasAuditFilter({ page: 4, limit: 100 })).toBe(false);
    expect(hasAuditFilter({ page: 1, limit: 20, actorId: ACTOR })).toBe(true);
  });
});

const CATALOG = [
  { action: "auth.login", label: "Đăng nhập" },
  { action: "auth.login-failed", label: "Đăng nhập thất bại" },
  { action: "user.lock", label: "Khoá tài khoản" },
  { action: "role-assignment.create", label: "Giao vai trò" },
  { action: "role.update", label: "Sửa vai trò" },
  { action: "role.permissions.update", label: "Cập nhật quyền" },
  { action: "branch.create", label: "Tạo chi nhánh" },
];

describe("auditActionOptions", () => {
  it("offers action families when no type is picked", () => {
    const values = auditActionOptions(undefined, CATALOG).map((option) => option.value);
    expect(values).toContain("role.");
    expect(values).toContain("role-assignment.");
    expect(values.every((value) => value.endsWith("."))).toBe(true);
  });

  it("offers the picked type's actions from the catalog", () => {
    expect(auditActionOptions("Branch", CATALOG)).toEqual([
      { value: "branch.create", label: "Tạo chi nhánh" },
    ]);
    const role = auditActionOptions("Role", CATALOG).map((option) => option.value);
    expect(role).toEqual(["role.update", "role.permissions.update"]);
  });

  it("files sign-ins and role assignments under accounts", () => {
    const user = auditActionOptions("User", CATALOG).map((option) => option.value);
    expect(user).toEqual([
      "auth.",
      "auth.login",
      "auth.login-failed",
      "user.lock",
      "role-assignment.create",
    ]);
  });

  it("names what a prefix filter also returns", () => {
    const login = auditActionOptions("User", CATALOG).find((o) => o.value === "auth.login");
    expect(login?.label).toBe("Đăng nhập (gồm cả Đăng nhập thất bại)");
  });
});

describe("search, company and action checks from the URL", () => {
  const COMPANY = "01a2833a-07be-7099-bfc9-77d8299694f9";

  it("keeps a trimmed search and a company id", () => {
    const query = toSystemAuditQuery({ search: "  Nhân sự ", companyId: COMPANY });
    expect(query.search).toBe("Nhân sự");
    expect(query.companyId).toBe(COMPANY);
  });

  it("drops a too long search and a malformed company id (the API answers 400)", () => {
    const query = toSystemAuditQuery({ search: "x".repeat(101), companyId: "abc" });
    expect(query.search).toBeUndefined();
    expect(query.companyId).toBeUndefined();
  });

  it("keeps an action from the catalog that the screen does not list yet", () => {
    expect(toSystemAuditQuery({ action: "user.archive" }).action).toBe("user.archive");
    expect(toSystemAuditQuery({ action: "DROP TABLE" }).action).toBeUndefined();
  });
});

describe("auditFilterSchema", () => {
  it("accepts the filters the screen sends", () => {
    const parsed = auditFilterSchema.safeParse({ entity: "User", action: "auth.", search: "an" });
    expect(parsed.success).toBe(true);
  });

  it("rejects an action of another record type and a reversed range", () => {
    expect(auditFilterSchema.safeParse({ entity: "Role", action: "auth." }).success).toBe(false);
    expect(auditFilterSchema.safeParse({ from: "2026-12-18", to: "2026-12-01" }).success).toBe(
      false,
    );
  });
});

describe("auditFilterOf", () => {
  it("leaves paging out, as the export takes none", () => {
    expect(auditFilterOf({ page: 3, limit: 50, entity: "Role" })).toEqual({ entity: "Role" });
  });
});
