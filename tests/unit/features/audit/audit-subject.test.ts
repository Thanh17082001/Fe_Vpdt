import { describe, expect, it } from "vitest";
import { auditFieldChanges } from "@/features/audit/utils/field-changes";
import { auditSubject } from "@/features/audit/utils/subject";
import { toActorOption } from "@/features/audit/utils/actor-option";

const actor = { id: "u1", email: "an@demo.vn", employee: { fullName: "Nguyễn Văn An" } };
const row = (patch: object) => ({
  action: "role.update",
  entity: "Role",
  entityId: "r1",
  before: null,
  after: null,
  actor: null,
  ...patch,
});

describe("auditSubject", () => {
  it("names a created record and links to it", () => {
    expect(
      auditSubject(row({ action: "role.create", after: { name: "Kế toán", code: "ACC" } })),
    ).toEqual({ name: "Kế toán", code: "ACC", href: "/admin/roles/r1" });
  });

  it("does not link a deleted record", () => {
    const subject = auditSubject(row({ action: "role.delete", before: { name: "Cũ" } }));
    expect(subject).toEqual({ name: "Cũ", code: undefined, href: undefined });
  });

  it("uses the actor's name for an account's own events", () => {
    const subject = auditSubject(
      row({ action: "auth.login", entity: "User", entityId: "u1", actor }),
    );
    expect(subject.name).toBe("Nguyễn Văn An");
    expect(subject.href).toBe("/admin/users/u1");
  });

  it("leaves the name out when an admin acted on another account", () => {
    const subject = auditSubject(
      row({ action: "user.lock", entity: "User", entityId: "u2", actor }),
    );
    expect(subject.name).toBeUndefined();
  });

  it("has no link for org units, which have no detail page", () => {
    expect(auditSubject(row({ action: "company.update", entity: "Company" })).href).toBeUndefined();
  });
});

describe("auditFieldChanges", () => {
  const labels = { name: "Tên", status: "Trạng thái", phone: "Điện thoại" };

  it("lists only changed fields, in label order, with value labels", () => {
    const changes = auditFieldChanges(
      { before: { status: "ACTIVE", phone: "0901" }, after: { phone: null, status: "INACTIVE" } },
      labels,
      { status: { ACTIVE: "Đang dùng", INACTIVE: "Ngừng dùng" } },
    );
    expect(changes).toEqual([
      { field: "status", label: "Trạng thái", from: "Đang dùng", to: "Ngừng dùng" },
      { field: "phone", label: "Điện thoại", from: "0901", to: "(trống)" },
    ]);
  });

  it("skips fields without a label and bad data", () => {
    expect(auditFieldChanges({ before: {}, after: { parentId: "x" } }, labels)).toEqual([]);
    expect(auditFieldChanges({ before: null, after: "oops" }, labels)).toEqual([]);
  });
});

describe("toActorOption", () => {
  it("shows the person's name with the email as a hint", () => {
    expect(toActorOption(actor)).toEqual({
      value: "u1",
      label: "Nguyễn Văn An",
      hint: "an@demo.vn",
    });
  });

  it("falls back to the email for an account without a person", () => {
    expect(toActorOption({ ...actor, employee: null })).toEqual({
      value: "u1",
      label: "an@demo.vn",
    });
  });
});

describe("auditSubject with null snapshot fields", () => {
  it("still names a company created without an email", () => {
    const subject = auditSubject(
      row({
        action: "company.create",
        entity: "Company",
        after: { name: "Công ty B", code: "CTB", email: null, phone: null },
      }),
    );
    expect(subject).toEqual({ name: "Công ty B", code: "CTB", href: undefined });
  });
});

describe("auditSubject with the API's entity label", () => {
  it("prefers the label written with the row", () => {
    const subject = auditSubject(
      row({ entityLabel: "Nhân sự (HR)", after: { name: "Khác", code: "X" } }),
    );
    expect(subject).toEqual({ name: "Nhân sự (HR)", href: "/admin/roles/r1" });
  });

  it("falls back to the snapshot when the label is null", () => {
    const subject = auditSubject(
      row({ action: "role.create", entityLabel: null, after: { name: "Kế toán", code: "ACC" } }),
    );
    expect(subject.name).toBe("Kế toán");
  });
});
