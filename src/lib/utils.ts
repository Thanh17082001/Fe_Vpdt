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
