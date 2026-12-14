// src/auth/auth.hooks.ts
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HOME_PATH, LOGIN_PATH } from "./auth.constants";
import { toApiError } from "@/lib/api/error-handler";
import { login, logout, restoreSession } from "./auth.api";
import { loginSchema, type LoginFieldErrors } from "./auth.schema";
import type { SessionUser } from "./auth.types";

/** Only follow ?next= when it stays on this site. */
function redirectTarget() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return HOME_PATH;
  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin
    ? `${url.pathname}${url.search}${url.hash}`
    : HOME_PATH;
}

/** For the admin layout: restores the session once on mount and redirects to login when signed out. */
export function useSession() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    restoreSession()
      .then((session) => {
        if (!active) return;
        if (session) {
          setUser(session);
        } else {
          const next = window.location.pathname + window.location.search;
          router.replace(`${LOGIN_PATH}?next=${encodeURIComponent(next)}`);
        }
      })
      .catch((err) => {
        if (active) setError(toApiError(err).message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  return { user, error, isLoading };
}

export function useLogin() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function submit(values: { email: string; password: string }) {
    setError(null);
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      const issues: LoginFieldErrors = {};
      for (const issue of parsed.error.issues) {
        issues[issue.path[0] as keyof LoginFieldErrors] ??= issue.message;
      }
      setFieldErrors(issues);
      return;
    }

    setFieldErrors({});
    setIsPending(true);
    try {
      await login(parsed.data);
      // Client-side navigation only: a full page load would drop the in-memory token.
      router.replace(redirectTarget());
      // isPending stays true until the next page replaces this one.
    } catch (err) {
      setError(toApiError(err).message);
      setIsPending(false);
    }
  }

  return { submit, fieldErrors, error, isPending };
}

export function useLogout() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function signOut() {
    setError(null);
    setIsPending(true);
    try {
      await logout();
      router.replace(LOGIN_PATH);
    } catch (err) {
      setError(toApiError(err).message);
      setIsPending(false);
    }
  }

  return { signOut, error, isPending };
}