"use client";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RECORD_STATUS_LABEL, RECORD_STATUSES, type RecordStatus } from "../types";
import type { CompanyRecord } from "../types/company";

export type CompanyFieldErrors = Partial<Record<string, string[]>>;

type CompanyFormFieldsProps = {
  company: CompanyRecord | null;
  errors: CompanyFieldErrors;
  status: RecordStatus;
  onStatusChange: (status: RecordStatus) => void;
};

const STATUS_OPTIONS = RECORD_STATUSES.map((value) => ({
  value,
  label: RECORD_STATUS_LABEL[value],
}));

const INACTIVE_HINT = "Không thêm được chi nhánh, phòng ban, nhân sự mới. Dữ liệu cũ giữ nguyên.";

const isRecordStatus = (value: string): value is RecordStatus =>
  RECORD_STATUSES.some((status) => status === value);

type TextFieldProps = {
  name: string;
  label: string;
  errors: CompanyFieldErrors;
  defaultValue: string | null | undefined;
  placeholder: string;
  required?: boolean;
  mono?: boolean;
  type?: "text" | "email" | "tel";
  className?: string;
};

function TextField({
  name,
  label,
  errors,
  defaultValue,
  placeholder,
  required,
  mono,
  type = "text",
  className,
}: TextFieldProps) {
  return (
    <div className={className}>
      <FormField id={`company-${name}`} label={label} required={required} errors={errors[name]}>
        {(control) => (
          <Input
            {...control}
            name={name}
            type={type}
            defaultValue={defaultValue ?? ""}
            placeholder={placeholder}
            autoComplete="off"
            className={mono ? "font-mono" : undefined}
          />
        )}
      </FormField>
    </div>
  );
}

/** Company fields; `company` null means a new company (code editable, no status). */
export function CompanyFormFields({
  company,
  errors,
  status,
  onStatusChange,
}: CompanyFormFieldsProps) {
  const isEdit = company !== null;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <FormField
          id="company-code"
          label="Mã công ty"
          required={!isEdit}
          errors={errors.code}
          hint={isEdit ? "Không đổi được mã sau khi tạo" : "Tự viết hoa khi lưu"}
        >
          {(control) => (
            <Input
              {...control}
              name="code"
              defaultValue={company?.code}
              disabled={isEdit}
              placeholder="VD: CTY-HN"
              autoComplete="off"
              className="font-mono uppercase"
            />
          )}
        </FormField>
      </div>
      <TextField
        name="shortName"
        label="Tên viết tắt"
        errors={errors}
        defaultValue={company?.shortName}
        placeholder="VD: Công ty Hà Nội"
      />
      <TextField
        name="name"
        label="Tên công ty"
        required
        errors={errors}
        defaultValue={company?.name}
        placeholder="VD: Công ty TNHH ABC Hà Nội"
        className="md:col-span-2"
      />
      <TextField
        name="taxCode"
        label="Mã số thuế"
        mono
        errors={errors}
        defaultValue={company?.taxCode}
        placeholder="VD: 0101234567"
      />
      <TextField
        name="representative"
        label="Người đại diện"
        errors={errors}
        defaultValue={company?.representative}
        placeholder="VD: Nguyễn Văn An"
      />
      <TextField
        name="phone"
        label="Điện thoại"
        type="tel"
        mono
        errors={errors}
        defaultValue={company?.phone}
        placeholder="VD: 0241234567"
      />
      <TextField
        name="email"
        label="Email"
        type="email"
        errors={errors}
        defaultValue={company?.email}
        placeholder="VD: lienhe@congty.vn"
      />
      <TextField
        name="address"
        label="Địa chỉ"
        errors={errors}
        defaultValue={company?.address}
        placeholder="VD: 12 Láng Hạ, phường Giảng Võ, Hà Nội"
        className="md:col-span-2"
      />
      {isEdit && (
        <FormField
          id="company-status"
          label="Trạng thái"
          errors={errors.status}
          hint={status === "INACTIVE" ? INACTIVE_HINT : undefined}
        >
          {(control) => (
            <Select
              {...control}
              value={status}
              onValueChange={(value) => isRecordStatus(value) && onStatusChange(value)}
              options={STATUS_OPTIONS}
            />
          )}
        </FormField>
      )}
    </div>
  );
}
