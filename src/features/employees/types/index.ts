import { z } from "zod";
import { codeRefSchema } from "@/types/session";

/** Employee as listed by `GET /employees` (fields used by pickers so far). */
export const employeeOptionSchema = z.object({
  id: z.string(),
  employeeCode: z.string(),
  fullName: z.string(),
  email: z.string().nullable(),
  company: codeRefSchema,
  department: codeRefSchema,
});
export type EmployeeOption = z.infer<typeof employeeOptionSchema>;
