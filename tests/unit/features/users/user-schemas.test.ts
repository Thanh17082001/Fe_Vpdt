import { describe, expect, it } from "vitest";
import { z } from "zod";
import { assignRoleSchema, createUserSchema, updateUserSchema } from "@/features/users/types";

const fieldErrors = (error: z.ZodError | undefined) =>
  error ? z.flattenError(error).fieldErrors : {};

describe("createUserSchema", () => {
  it("treats empty email and phone as not given", () => {
    const result = createUserSchema.safeParse({ employeeId: "e1", email: "  ", phone: "" });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ employeeId: "e1", email: undefined, phone: undefined });
  });

  it("requires an employee and checks email and Vietnamese phone formats", () => {
    const result = createUserSchema.safeParse({ employeeId: "", email: "nope", phone: "12345" });
    expect(Object.keys(fieldErrors(result.error)).sort()).toEqual(["email", "employeeId", "phone"]);
  });

  it("accepts a 10-digit phone starting with 0", () => {
    expect(createUserSchema.safeParse({ employeeId: "e1", phone: "0912345678" }).success).toBe(
      true,
    );
  });
});

describe("assignRoleSchema", () => {
  const base = { roleId: "r1", scopeType: "SELF", validFrom: "", validTo: "", note: "" };

  it("accepts a self assignment without an anchor", () => {
    expect(assignRoleSchema.safeParse(base).success).toBe(true);
  });

  it("requires an anchor unit for company, branch and department scopes", () => {
    for (const scopeType of ["COMPANY", "BRANCH", "DEPARTMENT", "DEPARTMENT_TREE"]) {
      const result = assignRoleSchema.safeParse({ ...base, scopeType });
      expect(fieldErrors(result.error)).toHaveProperty("anchorId");
      expect(assignRoleSchema.safeParse({ ...base, scopeType, anchorId: "u1" }).success).toBe(true);
    }
  });

  it("rejects a validity that ends before it starts", () => {
    const result = assignRoleSchema.safeParse({
      ...base,
      validFrom: "2027-01-10",
      validTo: "2027-01-01",
    });
    expect(fieldErrors(result.error)).toHaveProperty("validTo");
  });

  it("requires a role and a known scope type", () => {
    const result = assignRoleSchema.safeParse({ ...base, roleId: "", scopeType: "GALAXY" });
    expect(Object.keys(fieldErrors(result.error)).sort()).toEqual(["roleId", "scopeType"]);
  });
});

describe("updateUserSchema", () => {
  it("trims values and keeps a valid email and phone", () => {
    const result = updateUserSchema.safeParse({ email: " a@b.vn ", phone: " 0912345678 " });
    expect(result.data).toEqual({ email: "a@b.vn", phone: "0912345678" });
  });

  it("turns an empty phone into null so the API removes the number", () => {
    const result = updateUserSchema.safeParse({ email: "a@b.vn", phone: "  " });
    expect(result.success).toBe(true);
    expect(result.data?.phone).toBeNull();
  });

  it("requires an email, since the API cannot clear it", () => {
    const result = updateUserSchema.safeParse({ email: "  ", phone: "" });
    expect(result.error?.issues.map((issue) => [issue.path[0], issue.message])).toEqual([
      ["email", "Vui lòng nhập email"],
    ]);
  });

  it("validates email and Vietnamese phone formats", () => {
    const result = updateUserSchema.safeParse({ email: "bad", phone: "123" });
    expect(Object.keys(fieldErrors(result.error)).sort()).toEqual(["email", "phone"]);
  });

  it("rejects emails over 254 characters", () => {
    const result = updateUserSchema.safeParse({ email: `${"a".repeat(250)}@b.vn`, phone: "" });
    expect(Object.keys(fieldErrors(result.error))).toEqual(["email"]);
  });
});
