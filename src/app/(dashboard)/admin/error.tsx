"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" aria-hidden />
      </div>
      <h1 className="text-lg font-semibold">Không tải được dữ liệu</h1>
      <p className="max-w-md text-xs text-muted-foreground">
        Máy chủ đang bận hoặc mất kết nối. Vui lòng thử lại sau ít phút.
      </p>
      <Button variant="outline" size="sm" onClick={reset}>
        Thử lại
      </Button>
    </div>
  );
}
