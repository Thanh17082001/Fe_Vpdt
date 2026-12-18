import type * as React from "react";
import { FieldError, Label } from "./label";

type FieldControlProps = {
  id: string;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
};

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  errors?: string[];
  hint?: string;
  /** Receives the props that tie the control to its label and error text. */
  children: (control: FieldControlProps) => React.ReactNode;
};

/** Label + control + inline error, wired for screen readers. */
export function FormField({ id, label, required, errors, hint, children }: FormFieldProps) {
  const errorId = `${id}-error`;
  const hasError = Boolean(errors?.length);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children({
        id,
        "aria-invalid": hasError || undefined,
        "aria-describedby": hasError ? errorId : undefined,
      })}
      {hint && !hasError && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      <FieldError id={errorId} messages={errors} />
    </div>
  );
}
