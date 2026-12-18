import { KeyRound, type LucideIcon, UserRound } from "lucide-react";
import type { AccountTab } from "../types";

/** Shared by the user menu items and the dialog tabs so both show the same icon. */
export const ACCOUNT_TAB_ICON: Record<AccountTab, LucideIcon> = {
  info: UserRound,
  password: KeyRound,
};
