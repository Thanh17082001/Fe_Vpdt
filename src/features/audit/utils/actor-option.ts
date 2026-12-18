import type { ComboboxOption } from "@/components/ui/combobox";

type ActorAccount = { id: string; email: string; employee: { fullName: string } | null };

/** An account in the "performed by" picker: the person's name, with the email as a hint. */
export function toActorOption(account: ActorAccount): ComboboxOption {
  return account.employee
    ? { value: account.id, label: account.employee.fullName, hint: account.email }
    : { value: account.id, label: account.email };
}
