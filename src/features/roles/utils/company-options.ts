import type { SelectOption } from "@/components/ui/select";
import type { Company } from "@/features/organization/types";
import { SHARED_ROLE_LABEL, SHARED_ROLE_VALUE } from "../types";

/** "Dùng chung" first, then each company the user can see. */
export function roleOwnerOptions(companies: Company[]): SelectOption[] {
  return [
    { value: SHARED_ROLE_VALUE, label: SHARED_ROLE_LABEL },
    ...companies.map((company) => ({ value: company.id, label: company.name })),
  ];
}
