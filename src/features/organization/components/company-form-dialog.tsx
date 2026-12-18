"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createCompanyAction, updateCompanyAction } from "../actions/company-actions";
import type { RecordStatus } from "../types";
import { companyCreateSchema, companyUpdateSchema, type CompanyRecord } from "../types/company";
import { CompanyFormFields, type CompanyFieldErrors } from "./company-form-fields";

/** `company` undefined = closed, null = create, a record = edit. */
type CompanyFormDialogProps = { company: CompanyRecord | null | undefined; onClose: () => void };

export function CompanyFormDialog({ company, onClose }: CompanyFormDialogProps) {
  const open = company !== undefined;
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-2xl">
        {open && <CompanyForm initial={company} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

const FORM_KEYS = [
  "code",
  "name",
  "shortName",
  "taxCode",
  "address",
  "phone",
  "email",
  "representative",
] as const;

function readForm(form: HTMLFormElement) {
  const data = new FormData(form);
  return Object.fromEntries(FORM_KEYS.map((key) => [key, String(data.get(key) ?? "")]));
}

/** Client-side check with the action's own schema; null when the input is valid. */
function validate(schema: z.ZodType, input: unknown): CompanyFieldErrors | null {
  const parsed = schema.safeParse(input);
  return parsed.success ? null : z.flattenError(parsed.error).fieldErrors;
}

type CompanyFormProps = { initial: CompanyRecord | null; onClose: () => void };

function CompanyForm({ initial, onClose }: CompanyFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  /** Replaced by the latest saved version when someone else edited the company meanwhile. */
  const [company, setCompany] = useState(initial);
  const [status, setStatus] = useState<RecordStatus>(initial?.status ?? "ACTIVE");
  const [errors, setErrors] = useState<CompanyFieldErrors>({});

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const handleStale = (latest: CompanyRecord | null | undefined) => {
    if (!latest) return onClose();
    setCompany(latest);
    setStatus(latest.status);
    setErrors({});
  };

  const submit = (input: Record<string, string>) => {
    startTransition(async () => {
      const result = company
        ? await updateCompanyAction(company.id, company.revision, { ...input, status })
        : await createCompanyAction(input);
      if (result.success) {
        toast.success(result.message);
        return onClose();
      }
      toast.error(result.message);
      if (result.data) return handleStale(result.data.latest);
      setErrors(result.errors ?? {});
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = readForm(event.currentTarget);
    const fieldErrors = company
      ? validate(companyUpdateSchema, { ...input, status })
      : validate(companyCreateSchema, input);
    if (fieldErrors) return setErrors(fieldErrors);
    setErrors({});
    submit(input);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{company ? `Sửa công ty ${company.code}` : "Thêm công ty"}</DialogTitle>
        <DialogDescription>
          Thông tin pháp lý của công ty thành viên. Chi nhánh và phòng ban thêm ở các mục riêng.
        </DialogDescription>
      </DialogHeader>
      <CompanyFormFields
        key={company?.revision}
        company={company}
        errors={errors}
        status={status}
        onStatusChange={setStatus}
      />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Huỷ
        </Button>
        <Button type="submit" isLoading={isPending}>
          {company ? "Lưu thay đổi" : "Thêm công ty"}
        </Button>
      </DialogFooter>
    </form>
  );
}
