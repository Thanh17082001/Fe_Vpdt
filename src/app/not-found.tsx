import type { Metadata } from "next";
import { NotFoundState } from "@/components/feedback/not-found-state";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

/** Unknown URL outside the app shell (no session yet, or not under a dashboard route). */
export default function RootNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <NotFoundState />
    </main>
  );
}
