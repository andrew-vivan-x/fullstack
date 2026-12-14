// src/auth/auth.context.tsx
"use client";

import { createContext, useContext } from "react";
import type { SessionUser } from "./auth.types";

const SessionContext = createContext<SessionUser | null>(null);

/** Provided by the admin layout once the session is restored. */
export function SessionProvider({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>;
}

/** The signed-in user. Only usable under the admin layout, which renders children after sign-in. */
export function useCurrentUser(): SessionUser {
  const user = useContext(SessionContext);
  if (!user) throw new Error("useCurrentUser must be used inside <SessionProvider>");
  return user;
}