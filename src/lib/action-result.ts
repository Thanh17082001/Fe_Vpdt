import { z } from "zod";
import type { ActionResult } from "@/types/action";

export const INVALID_INPUT_MESSAGE = "Thông tin chưa hợp lệ, vui lòng kiểm tra lại.";

/** Failed validation as an action result, with per-field errors when there is a Zod error. */
export function invalidInput(error?: z.ZodError): ActionResult<never> {
  return {
    success: false,
    message: INVALID_INPUT_MESSAGE,
    errors: error ? z.flattenError(error).fieldErrors : undefined,
  };
}
