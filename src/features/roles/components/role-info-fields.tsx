"use client";

import { FormField } from "@/components/ui/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Company } from "@/features/organization/types";
import {
  ROLE_STATUS_LABEL,
  ROLE_STATUSES,
  SYSTEM_ROLE_STATUS_HINT,
  type RoleDetail,
  type RoleFormData,
  type RoleStatus,
} from "../types";
import { roleOwnerLabel } from "../utils/role-columns";
import { roleOwnerOptions } from "../utils/company-options";

type RoleInfoFieldsProps = {
  role?: RoleDetail;
  companies: Company[];
  companyId: string;
  onCompanyChange: (value: string) => void;
  status: RoleStatus;
  onStatusChange: (value: RoleStatus) => void;
  isStatusLocked: boolean;
  errors: Partial<Record<keyof RoleFormData, string[]>>;
};

const STATUS_OPTIONS = ROLE_STATUSES.map((value) => ({ value, label: ROLE_STATUS_LABEL[value] }));
const isRoleStatus = (value: string): value is RoleStatus =>
  ROLE_STATUSES.some((status) => status === value);

/** Code and owner are fixed after creation (the back end keys grants on them). */
export function RoleInfoFields(props: RoleInfoFieldsProps) {
  const { role, companies, errors } = props;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField
        id="code"
        label="Mã vai trò"
        required={!role}
        errors={errors.code}
        hint={role ? undefined : "VD: KE_TOAN_TRUONG"}
      >
        {(control) => (
          <Input
            {...control}
            name="code"
            defaultValue={role?.code}
            disabled={Boolean(role)}
            className="font-mono uppercase"
          />
        )}
      </FormField>
      <FormField id="name" label="Tên vai trò" required errors={errors.name}>
        {(control) => (
          <Input
            {...control}
            name="name"
            defaultValue={role?.name}
            placeholder="VD: Kế toán trưởng"
          />
        )}
      </FormField>
      <FormField id="companyId" label="Phạm vi sử dụng" errors={errors.companyId}>
        {(control) =>
          role ? (
            <Input {...control} value={roleOwnerLabel(role)} disabled readOnly />
          ) : (
            <Select
              {...control}
              value={props.companyId}
              onValueChange={props.onCompanyChange}
              options={roleOwnerOptions(companies)}
            />
          )
        }
      </FormField>
      {role && (
        <FormField
          id="status"
          label="Trạng thái"
          errors={errors.status}
          hint={props.isStatusLocked ? SYSTEM_ROLE_STATUS_HINT : undefined}
        >
          {(control) => (
            <Select
              {...control}
              value={props.status}
              onValueChange={(value) => isRoleStatus(value) && props.onStatusChange(value)}
              options={STATUS_OPTIONS}
              disabled={props.isStatusLocked}
            />
          )}
        </FormField>
      )}
      <div className="md:col-span-2">
        <FormField id="description" label="Mô tả" errors={errors.description}>
          {(control) => (
            <Textarea
              {...control}
              name="description"
              defaultValue={role?.description ?? ""}
              placeholder="VD: Duyệt bảng lương và xem báo cáo tài chính"
            />
          )}
        </FormField>
      </div>
    </div>
  );
}
