import { describe, expect, it } from "vitest";
import { roleCloneSchema, roleFormSchema, SHARED_ROLE_VALUE } from "@/features/roles/types";

const valid = {
  code: " hr_staff ",
  name: "Nhân sự",
  status: "ACTIVE",
  permissionKeys: ["Employee.View"],
};

describe("roleFormSchema", () => {
  it("upper-cases and trims the code", () => {
    expect(roleFormSchema.parse(valid).code).toBe("HR_STAFF");
  });

  it("rejects codes that do not start with a letter or contain symbols", () => {
    expect(roleFormSchema.safeParse({ ...valid, code: "1ABC" }).success).toBe(false);
    expect(roleFormSchema.safeParse({ ...valid, code: "HR-STAFF" }).success).toBe(false);
  });

  it("maps the shared-role option to no company", () => {
    expect(
      roleFormSchema.parse({ ...valid, companyId: SHARED_ROLE_VALUE }).companyId,
    ).toBeUndefined();
    expect(roleFormSchema.parse({ ...valid, companyId: "c1" }).companyId).toBe("c1");
  });
});

describe("roleCloneSchema", () => {
  it("requires a name of at least 2 characters", () => {
    expect(roleCloneSchema.safeParse({ code: "COPY", name: "A" }).success).toBe(false);
    expect(roleCloneSchema.safeParse({ code: "COPY", name: "Bản sao" }).success).toBe(true);
  });
});
