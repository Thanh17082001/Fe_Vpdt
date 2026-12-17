"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X, FileText, User, Mail, DollarSign, Loader2, Save, Plus } from "lucide-react";
import { toast } from "sonner";
import { type ExampleItem } from "../types";
import {
  createExampleAction,
  updateExampleAction,
  type ActionState,
} from "../actions/example-actions";

interface ExampleModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (item: ExampleItem, isEdit: boolean) => void;
  initialData?: ExampleItem | null;
}

export function ExampleModalDialog({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}: ExampleModalDialogProps) {
  const [mounted, setMounted] = React.useState(false);
  const [isPending, setIsPending] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});

  const isEdit = Boolean(initialData);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Reset errors when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setErrors({});
    }
  }, [isOpen, initialData]);

  // Handle escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isPending) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isPending, onClose]);

  if (!mounted || !isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);

    let res: ActionState;
    if (isEdit && initialData) {
      res = await updateExampleAction(initialData.id, null, formData);
    } else {
      res = await createExampleAction(null, formData);
    }

    setIsPending(false);

    if (res.success && res.data) {
      toast.success(res.message);
      onSuccess(res.data, isEdit);
      onClose();
    } else {
      toast.error(res.message || "Có lỗi xảy ra");
      if (res.errors) {
        setErrors(res.errors);
      }
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity duration-200 animate-in fade-in"
        onClick={() => {
          if (!isPending) onClose();
        }}
      />

      {/* Modal Dialog Content */}
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl duration-200 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isEdit ? <FileText className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {isEdit ? `Chỉnh sửa bản ghi #${initialData?.id}` : "Thêm mới bản ghi (Modal)"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isEdit
                  ? "Cập nhật dữ liệu ngay trên popup mà không cần tải lại hay chuyển trang."
                  : "Thêm mới dữ liệu vào hệ thống với form xác thực trực tiếp."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body (Scrollable if screen is small) */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto py-4">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Tiêu đề bài viết <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              name="title"
              defaultValue={initialData?.title || ""}
              placeholder="VD: Modern Enterprise Architecture 2026"
              className={`h-9 w-full rounded-xl border bg-background px-3 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                errors.title ? "border-destructive focus:border-destructive" : "border-input"
              }`}
            />
            {errors.title && (
              <p className="text-[11px] font-medium text-destructive">{errors.title[0]}</p>
            )}
          </div>

          {/* Content Body */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Nội dung mô tả <span className="text-destructive">*</span>
            </label>
            <textarea
              name="body"
              rows={3}
              defaultValue={initialData?.body || ""}
              placeholder="Nhập nội dung mô tả chi tiết của bản ghi..."
              className={`w-full rounded-xl border bg-background p-3 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                errors.body ? "border-destructive focus:border-destructive" : "border-input"
              }`}
            />
            {errors.body && (
              <p className="text-[11px] font-medium text-destructive">{errors.body[0]}</p>
            )}
          </div>

          {/* Author Name & Email */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Tên tác giả <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="authorName"
                  defaultValue={initialData?.author.name || "Alex Rivers"}
                  placeholder="VD: Alex Rivers"
                  className={`h-9 w-full rounded-xl border bg-background pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                    errors.authorName ? "border-destructive" : "border-input"
                  }`}
                />
              </div>
              {errors.authorName && (
                <p className="text-[11px] font-medium text-destructive">{errors.authorName[0]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Email tác giả <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  name="authorEmail"
                  defaultValue={initialData?.author.email || "alex.r@example.com"}
                  placeholder="VD: alex@example.com"
                  className={`h-9 w-full rounded-xl border bg-background pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                    errors.authorEmail ? "border-destructive" : "border-input"
                  }`}
                />
              </div>
              {errors.authorEmail && (
                <p className="text-[11px] font-medium text-destructive">{errors.authorEmail[0]}</p>
              )}
            </div>
          </div>

          {/* Taxonomy: Category, Status & Amount */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Danh mục</label>
              <select
                name="category"
                defaultValue={initialData?.category || "Templates"}
                className="h-9 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="Templates">Templates</option>
                <option value="Design Systems">Design Systems</option>
                <option value="Components">Components</option>
                <option value="Marketing">Marketing</option>
                <option value="Integrations">Integrations</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Trạng thái</label>
              <select
                name="status"
                defaultValue={initialData?.status || "published"}
                className="h-9 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Doanh thu / Giá ($) <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  step="0.01"
                  name="amount"
                  defaultValue={initialData?.amount ?? 49.99}
                  placeholder="49.99"
                  className={`h-9 w-full rounded-xl border bg-background pe-3 ps-9 font-mono text-xs font-medium text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                    errors.amount ? "border-destructive" : "border-input"
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="text-[11px] font-medium text-destructive">{errors.amount[0]}</p>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-input bg-background px-4 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>{isEdit ? "Cập nhật" : "Tạo mới ngay"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
