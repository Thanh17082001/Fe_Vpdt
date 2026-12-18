import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

/**
 * Catches every URL no other route matches (including `ROUTES.NOT_FOUND`, where unbuilt modules
 * point), so the 404 renders inside the dashboard layout instead of a bare page.
 */
export default function MissingPage() {
  notFound();
}
