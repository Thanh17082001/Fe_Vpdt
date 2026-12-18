import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Định dạng số an toàn với SSR (Deterministic Number Formatting)
 * Tránh lỗi Hydration Mismatch giữa Server Node.js (dấu phẩy ,) và Client trình duyệt (dấu chấm .)
 */
export function formatNumber(value: number): string {
  const parts = value.toString().split(".");
  parts[0] = (parts[0] ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.join(".");
}

/**
 * Định dạng tiền tệ an toàn với SSR
 */
export function formatCurrency(amount: number): string {
  return `$${formatNumber(Number(amount.toFixed(2)))}`;
}

/** Vietnam has no daylight saving: a fixed UTC+7 offset keeps server and client output equal. */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

function toVietnamParts(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  const local = new Date(date.getTime() + VN_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    day: pad(local.getUTCDate()),
    month: pad(local.getUTCMonth() + 1),
    year: String(local.getUTCFullYear()),
    hour: pad(local.getUTCHours()),
    minute: pad(local.getUTCMinutes()),
  };
}

/** `17/12/2026`, in Asia/Ho_Chi_Minh. Empty string for missing or invalid input. */
export function formatDate(value: string | Date | null | undefined): string {
  const p = value ? toVietnamParts(value) : null;
  return p ? `${p.day}/${p.month}/${p.year}` : "";
}

/** `17/12/2026 14:05` (24h), in Asia/Ho_Chi_Minh. */
export function formatDateTime(value: string | Date | null | undefined): string {
  const p = value ? toVietnamParts(value) : null;
  return p ? `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}` : "";
}

/** `14:05` (24h), in Asia/Ho_Chi_Minh. */
export function formatTime(value: string | Date | null | undefined): string {
  const p = value ? toVietnamParts(value) : null;
  return p ? `${p.hour}:${p.minute}` : "";
}

/** Avatar initials: last word, then first word ("Nguyễn Văn An" → "AN"). */
export function initialsOf(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const last = words.at(-1)?.charAt(0) ?? "";
  const first = words.length > 1 ? (words.at(0)?.charAt(0) ?? "") : "";
  return (last + first).toUpperCase();
}
