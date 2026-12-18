import { z } from "zod";

/**
 * Typed, validated environment.
 *
 * - `clientEnv`: NEXT_PUBLIC_* only. Safe to import anywhere.
 * - `serverEnv`: secrets / internal URLs. Import only from services, actions or
 *   route handlers. Every key must be read explicitly from `process.env` so Next
 *   can inline the public ones at build time.
 */

const clientSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("E-OFFICE"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3008"),
});

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Mock source of the `examples` reference module only. */
  API_BASE_URL: z.url().default("https://jsonplaceholder.typicode.com"),
  /** E-OFFICE back end (be-vpdt), including the version prefix. Called from the server only. */
  BACKEND_API_URL: z.url().default("http://localhost:4000/api/v1"),
});

function parse<T extends z.ZodType>(schema: T, input: Record<string, string | undefined>) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const details = JSON.stringify(z.flattenError(result.error).fieldErrors, null, 2);
    throw new Error(`Invalid environment variables:\n${details}`);
  }
  return result.data as z.infer<T>;
}

export const clientEnv = parse(clientSchema, {
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

const isServer = typeof window === "undefined";

export const serverEnv = isServer
  ? parse(serverSchema, {
      NODE_ENV: process.env.NODE_ENV,
      API_BASE_URL: process.env.API_BASE_URL,
      BACKEND_API_URL: process.env.BACKEND_API_URL,
    })
  : (new Proxy({} as z.infer<typeof serverSchema>, {
      get(_, key) {
        throw new Error(`serverEnv.${String(key)} was accessed in the browser.`);
      },
    }) as z.infer<typeof serverSchema>);
