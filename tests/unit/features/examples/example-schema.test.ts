import { describe, expect, it } from "vitest";
import { z } from "zod";
import { exampleFormSchema } from "@/features/examples/types";

const valid = {
  title: "Quarterly report",
  body: "Long enough body content",
  authorName: "Ada",
  authorEmail: "ada@example.com",
  category: "Templates",
  status: "draft",
  amount: "120.5",
};

describe("exampleFormSchema", () => {
  it("accepts valid FormData-like input and coerces amount", () => {
    const result = exampleFormSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.amount).toBe(120.5);
  });

  it("returns field-level errors that forms can render inline", () => {
    const result = exampleFormSchema.safeParse({ ...valid, authorEmail: "nope", category: "X" });
    expect(result.success).toBe(false);
    const fieldErrors = z.flattenError(result.error!).fieldErrors;
    expect(fieldErrors.authorEmail).toEqual(["Invalid email address"]);
    expect(fieldErrors.category).toEqual(["Please select a valid category"]);
  });
});
