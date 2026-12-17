/**
 * Unified return shape for every Server Action.
 * `errors` mirrors `z.flattenError(error).fieldErrors` so forms can render them inline.
 */
export type ActionResult<TData = undefined> = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: TData;
};
