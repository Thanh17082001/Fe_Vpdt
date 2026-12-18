"use client";

import { createContext, useContext } from "react";
import type { Session } from "@/types/session";

const SessionContext = createContext<Session | null>(null);

/** Makes the server-fetched session available to client components (menus, `<Can>`). */
export function SessionProvider({
  session,
  children,
}: {
  session: Session;
  children: React.ReactNode;
}) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession(): Session | null {
  return useContext(SessionContext);
}
