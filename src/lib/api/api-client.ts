import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { serverEnv } from "@/lib/env";
import type { ActionResult } from "@/types/action";
import { RATE_LIMITED_MESSAGE, TOO_MANY_REQUESTS } from "./api-messages";
import { SESSION_COOKIES, SESSION_ENDED_QUERY } from "./session-cookies";

/** Error body of the back end: `{ statusCode, message, errors?, requestId }`. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Query;
}

const PASSWORD_CHANGE_REQUIRED = "Bạn cần đổi mật khẩu trước khi tiếp tục.";
const GENERIC_ERROR = "Có lỗi xảy ra, vui lòng thử lại.";

/**
 * Authenticated request to the back end from server code. The middleware keeps the access token
 * fresh, so a 401 here means the session is really over. Failed responses throw `ApiError`.
 */
async function send(path: string, options: ApiFetchOptions): Promise<Response> {
  const token = (await cookies()).get(SESSION_COOKIES.access)?.value;
  if (!token) redirect(ROUTES.AUTH.LOGIN);

  const res = await fetch(`${serverEnv.BACKEND_API_URL}${path}${toSearch(options.query)}`, {
    method: options.method ?? "GET",
    cache: "no-store",
    headers: {
      authorization: `Bearer ${token}`,
      ...(options.body !== undefined && { "content-type": "application/json" }),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 401) {
    redirect(`${ROUTES.AUTH.LOGIN}?${SESSION_ENDED_QUERY.key}=${SESSION_ENDED_QUERY.value}`);
  }
  if (res.ok) return res;

  const body = (await res.json().catch(() => null)) as {
    message?: string;
    errors?: Record<string, string[]>;
  } | null;
  if (res.status === 403 && body?.message === PASSWORD_CHANGE_REQUIRED) {
    redirect(ROUTES.AUTH.CHANGE_PASSWORD);
  }
  const message =
    res.status === TOO_MANY_REQUESTS ? RATE_LIMITED_MESSAGE : (body?.message ?? GENERIC_ERROR);
  throw new ApiError(res.status, message, body?.errors);
}

/** JSON call to the back end from server components and server actions. */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const res = await send(path, options);
  return (await res.json().catch(() => null)) as T;
}

const FILENAME_PATTERN = /filename="([^"]+)"/;

/** A text file the back end sends as an attachment (e.g. a CSV export), with its file name. */
export async function apiFetchTextFile(
  path: string,
  options: ApiFetchOptions & { fallbackName: string },
): Promise<{ filename: string; content: string }> {
  const res = await send(path, options);
  const disposition = res.headers.get("content-disposition") ?? "";
  return {
    filename: FILENAME_PATTERN.exec(disposition)?.[1] ?? options.fallbackName,
    // Decoding drops the UTF-8 BOM; the browser side adds it back for Excel.
    content: await res.text(),
  };
}

/** Vietnamese message safe to show: API messages are written for users, anything else is not. */
export function toUserMessage(error: unknown, fallback = GENERIC_ERROR): string {
  return error instanceof ApiError ? error.message : fallback;
}

const CONFLICT = 409;
/**
 * Start of the API's message for an outdated `revision`. The API shares the 409 status with
 * duplicate-code errors, so the message is the only way to tell them apart.
 */
const STALE_REVISION_MESSAGE = "Dữ liệu đã được người khác cập nhật";

/** True for any 409: a duplicate, an outdated revision, or data that changed mid-action. */
export function isConflict(error: unknown): boolean {
  return error instanceof ApiError && error.status === CONFLICT;
}

/** True when an update was rejected because someone else saved the record first. */
export function isStaleRevision(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === CONFLICT &&
    error.message.startsWith(STALE_REVISION_MESSAGE)
  );
}

/**
 * Failed action result from an API error: the user-safe message plus per-field errors, so the
 * form shows them under each field. `conflictFields` maps the start of a 409 message (duplicate
 * code, duplicate tax code) to the field it belongs to.
 */
export function toActionFailure(
  error: unknown,
  fallback: string,
  conflictFields: Record<string, string> = {},
): ActionResult<never> {
  const message = toUserMessage(error, fallback);
  if (!(error instanceof ApiError)) return { success: false, message };
  if (error.status !== CONFLICT) return { success: false, message, errors: error.fieldErrors };
  const field = Object.entries(conflictFields).find(([prefix]) => message.startsWith(prefix))?.[1];
  return { success: false, message, errors: field ? { [field]: [message] } : undefined };
}

function toSearch(query: Query | undefined): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}
