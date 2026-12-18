"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { ROUTES } from "@/lib/constants/routes";
import type { ActionResult } from "@/types/action";
import { createRoleAction, updateRoleAction } from "../actions/role-actions";
import {
  LOCKED_ROLE_CODE,
  roleFormSchema,
  type RoleDetail,
  type RoleFormData,
  type RoleUpdateData,
} from "../types";
import { buildRolePatch, deactivatesHolders } from "../utils/role-patch";

export type RoleFieldErrors = Partial<Record<keyof RoleFormData, string[]>>;

type UseRoleFormSubmitOptions = {
  role?: RoleDetail;
  /** Called when a field of the info tab is invalid, so the form can show that tab. */
  onInvalidInfo: () => void;
  onSaved: () => void;
};

type PendingUpdate = { patch: RoleUpdateData; keys: string[] | null };

const hasInfoErrors = (errors: RoleFieldErrors) =>
  Object.keys(errors).some((field) => field !== "permissionKeys");

/**
 * Validates on the client, calls the create/update action, reports the result. Deactivating a
 * role that still has holders waits for `confirmDeactivation`, since they lose access at once.
 */
export function useRoleFormSubmit({ role, onInvalidInfo, onSaved }: UseRoleFormSubmitOptions) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<RoleFieldErrors>({});
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdate | null>(null);
  const isLocked = role?.code === LOCKED_ROLE_CODE;

  const showErrors = (next: RoleFieldErrors) => {
    setErrors(next);
    if (hasInfoErrors(next)) onInvalidInfo();
  };

  const save = (call: () => Promise<ActionResult<unknown>>) =>
    startTransition(async () => {
      const result = await call();
      setPendingUpdate(null);
      if (!result.success) {
        showErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      onSaved();
      router.push(ROUTES.ADMIN.ROLES.INDEX);
      // The current user may hold this role: reload the session so menus match the new rights.
      router.refresh();
    });

  const submit = (input: Record<keyof RoleFormData, unknown>, hasPermissionChanges: boolean) => {
    const parsed = roleFormSchema.safeParse(input);
    if (!parsed.success) {
      showErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    if (!role) return save(() => createRoleAction(input));
    const update: PendingUpdate = {
      patch: buildRolePatch(role, parsed.data),
      keys: isLocked || !hasPermissionChanges ? null : parsed.data.permissionKeys,
    };
    if (deactivatesHolders(role, update.patch)) return setPendingUpdate(update);
    save(() => updateRoleAction(role.id, update.patch, update.keys));
  };

  const confirmDeactivation = () => {
    if (!role || !pendingUpdate) return;
    const { patch, keys } = pendingUpdate;
    save(() => updateRoleAction(role.id, patch, keys));
  };

  return {
    isPending,
    errors,
    submit,
    deactivation: {
      open: pendingUpdate !== null,
      confirm: confirmDeactivation,
      cancel: () => setPendingUpdate(null),
    },
  };
}
