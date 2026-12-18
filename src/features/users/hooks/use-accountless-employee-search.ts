"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import type { EmployeeOption } from "@/features/employees/types";
import { searchAccountlessEmployeesAction } from "../actions/user-actions";

const SEARCH_DELAY_MS = 300;

/** Debounced server search over employees without a login, for the create-account picker. */
export function useAccountlessEmployeeSearch() {
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [isLoading, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const search = (term: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startTransition(async () => {
        const result = await searchAccountlessEmployeesAction(term);
        if (!result.success || !result.data) return void toast.error(result.message);
        setEmployees(result.data);
      });
    }, SEARCH_DELAY_MS);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return { employees, isLoading, search };
}
