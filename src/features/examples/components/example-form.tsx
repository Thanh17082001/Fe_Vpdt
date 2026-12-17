"use client";
import { ROUTES } from "@/lib/constants/routes";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  DollarSign,
  Tag,
  CheckCircle2,
  FileText,
  ArrowLeft,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { type ExampleItem } from "../types";
import {
  createExampleAction,
  updateExampleAction,
  type ActionState,
} from "../actions/example-actions";

interface ExampleFormProps {
  initialData?: ExampleItem | null;
  mode: "create" | "edit";
}

export function ExampleForm({ initialData, mode }: ExampleFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});

  const isEdit = mode === "edit" && !!initialData;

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

    if (res.success) {
      toast.success(res.message);
      router.push(ROUTES.DASHBOARD.EXAMPLES.INDEX);
      router.refresh();
    } else {
      toast.error(res.message || "Có lỗi xảy ra");
      if (res.errors) {
        setErrors(res.errors);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-input bg-background text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {isEdit ? `Edit Post #${initialData.id}` : "Create New Post"}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isEdit
                ? "Update existing details, author metadata, and publishing status."
                : "Add a new post entity to the system with full validation."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push(ROUTES.DASHBOARD.EXAMPLES.INDEX)}
            className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-input bg-background px-4 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>{isEdit ? "Save Changes" : "Create Post"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Form Layout: 2 Columns */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Left Column: Post Details (2 cols) */}
        <div className="space-y-5 md:col-span-2">
          {/* Section 1: Content */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <FileText className="h-4 w-4 text-primary" />
              <span>General Information</span>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Post Title <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                name="title"
                defaultValue={initialData?.title || ""}
                placeholder="e.g. Modern Architecture for Enterprise SaaS"
                className={`h-10 w-full rounded-xl border bg-background px-3 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                  errors.title ? "border-destructive focus:border-destructive" : "border-input"
                }`}
              />
              {errors.title && (
                <p className="text-[11px] font-medium text-destructive">{errors.title[0]}</p>
              )}
            </div>

            {/* Body */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Content Body <span className="text-destructive">*</span>
              </label>
              <textarea
                name="body"
                rows={5}
                defaultValue={initialData?.body || ""}
                placeholder="Detailed description or content of the post..."
                className={`w-full rounded-xl border bg-background p-3 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                  errors.body ? "border-destructive focus:border-destructive" : "border-input"
                }`}
              />
              {errors.body && (
                <p className="text-[11px] font-medium text-destructive">{errors.body[0]}</p>
              )}
            </div>
          </div>

          {/* Section 2: Author Details */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <User className="h-4 w-4 text-primary" />
              <span>Author Information</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Author Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Author Name <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    name="authorName"
                    defaultValue={initialData?.author.name || "Alex Rivers"}
                    placeholder="e.g. Alex Rivers"
                    className={`h-10 w-full rounded-xl border bg-background pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                      errors.authorName ? "border-destructive" : "border-input"
                    }`}
                  />
                </div>
                {errors.authorName && (
                  <p className="text-[11px] font-medium text-destructive">{errors.authorName[0]}</p>
                )}
              </div>

              {/* Author Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Author Email <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    name="authorEmail"
                    defaultValue={initialData?.author.email || "alex.r@example.com"}
                    placeholder="e.g. alex@example.com"
                    className={`h-10 w-full rounded-xl border bg-background pe-3 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                      errors.authorEmail ? "border-destructive" : "border-input"
                    }`}
                  />
                </div>
                {errors.authorEmail && (
                  <p className="text-[11px] font-medium text-destructive">
                    {errors.authorEmail[0]}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Taxonomy, Pricing & Status (1 col) */}
        <div className="space-y-5">
          {/* Status & Category Card */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Tag className="h-4 w-4 text-primary" />
              <span>Classification</span>
            </div>

            {/* Status Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Publishing Status</label>
              <select
                name="status"
                defaultValue={initialData?.status || "published"}
                className="h-10 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {/* Category Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Category</label>
              <select
                name="category"
                defaultValue={initialData?.category || "Templates"}
                className="h-10 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="Templates">Templates</option>
                <option value="Design Systems">Design Systems</option>
                <option value="Components">Components</option>
                <option value="Marketing">Marketing</option>
                <option value="Integrations">Integrations</option>
              </select>
            </div>

            {/* Amount / Price */}
            <div className="space-y-1.5 border-t border-border pt-2">
              <label className="text-xs font-medium text-foreground">
                Revenue / Price ($) <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="number"
                  step="0.01"
                  name="amount"
                  defaultValue={initialData?.amount ?? 49.99}
                  placeholder="49.99"
                  className={`h-10 w-full rounded-xl border bg-background pe-3 ps-9 font-mono text-xs font-medium text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${
                    errors.amount ? "border-destructive" : "border-input"
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="text-[11px] font-medium text-destructive">{errors.amount[0]}</p>
              )}
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/40 p-4 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Clean CRUD Architecture</span>
            </div>
            <p className="leading-relaxed text-muted-foreground">
              Form này tự động kết nối với Server Action Next.js 15, xác thực chặt chẽ qua Zod, kích
              hoạt revalidate cache và thông báo qua Sonner Toast.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
