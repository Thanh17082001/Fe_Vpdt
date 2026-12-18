import { describe, expect, it } from "vitest";
import { z } from "zod";
import { companyCreateSchema, companyUpdateSchema } from "@/features/organization/types/company";

const valid = {
  code: " flux-hn ",
  name: "Công ty TNHH FLUX Hà Nội",
  shortName: "",
  taxCode: "0101234567",
  address: "",
  phone: "0241234567",
  email: "lienhe@flux.vn",
  representative: "Nguyễn Văn An",
};

function firstError(input: Record<string, unknown>, field: string) {
  const result = companyCreateSchema.safeParse({ ...valid, ...input });
  if (result.success) return undefined;
  return z.flattenError(result.error).fieldErrors[field as keyof typeof valid]?.[0];
}

describe("companyCreateSchema", () => {
  it("accepts a valid company and normalizes the code", () => {
    const result = companyCreateSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.code).toBe("FLUX-HN");
  });

  it("accepts empty optional fields", () => {
    const result = companyCreateSchema.safeParse({
      code: "AB",
      name: "AB",
      taxCode: "",
      phone: "",
      email: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a bad code", () => {
    const message = "Mã gồm 2–20 ký tự: chữ in hoa, chữ số, gạch ngang hoặc gạch dưới";
    expect(firstError({ code: "A" }, "code")).toBe(message);
    expect(firstError({ code: "FLUX HN" }, "code")).toBe(message);
    expect(firstError({ code: "A".repeat(21) }, "code")).toBe(message);
  });

  it("rejects a short name", () => {
    expect(firstError({ name: " A " }, "name")).toBe("Tên công ty tối thiểu 2 ký tự");
  });

  it("accepts both tax code forms and rejects others", () => {
    expect(firstError({ taxCode: "0101234567-001" }, "taxCode")).toBeUndefined();
    expect(firstError({ taxCode: "01012345" }, "taxCode")).toBe(
      "Mã số thuế gồm 10 chữ số, hoặc dạng 0123456789-001",
    );
  });

  it("rejects a phone not starting with 0 or of the wrong length", () => {
    const message = "Số điện thoại gồm 10–11 chữ số, bắt đầu bằng 0";
    expect(firstError({ phone: "1241234567" }, "phone")).toBe(message);
    expect(firstError({ phone: "024123" }, "phone")).toBe(message);
  });

  it("rejects a malformed email", () => {
    expect(firstError({ email: "lienhe@" }, "email")).toBe("Email không đúng định dạng");
  });
});

describe("companyUpdateSchema", () => {
  it("drops the code and requires a status", () => {
    const result = companyUpdateSchema.safeParse({ ...valid, status: "INACTIVE" });
    expect(result.success).toBe(true);
    expect(result.data).not.toHaveProperty("code");
    expect(companyUpdateSchema.safeParse(valid).success).toBe(false);
  });
});
