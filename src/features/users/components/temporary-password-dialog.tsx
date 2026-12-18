"use client";

import { useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type TemporaryPasswordDialogProps = {
  /** Shown once: closing the dialog drops it from memory for good. */
  password: string | null;
  accountLabel: string;
  onClose: () => void;
};

export function TemporaryPasswordDialog({
  password,
  accountLabel,
  onClose,
}: TemporaryPasswordDialogProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setIsCopied(true);
    } catch {
      toast.error("Trình duyệt không cho sao chép, hãy chép tay mật khẩu.");
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (open) return;
    setIsCopied(false);
    onClose();
  };

  return (
    <Dialog open={password !== null} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" aria-hidden />
            Mật khẩu tạm
          </DialogTitle>
          <DialogDescription>
            Gửi mật khẩu này cho {accountLabel} qua kênh an toàn. Mật khẩu chỉ hiện một lần; người
            dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted px-3 py-2">
          <code className="flex-1 select-all break-all font-mono text-sm">{password}</code>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleCopy}
            aria-label="Sao chép mật khẩu"
          >
            {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
          </Button>
        </div>
        <DialogFooter>
          <Button type="button" onClick={() => handleOpenChange(false)}>
            Tôi đã lưu mật khẩu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
