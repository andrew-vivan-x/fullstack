// src/app/admin/login/layout.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { restoreSession } from "@/auth";
import { HOME_PATH } from "@/auth/auth.constants";

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  // Already signed in (valid refresh cookie)? Skip the form. Nest only issues sessions to admin roles.
  useEffect(() => {
    let active = true;

    restoreSession()
      .then((user) => {
        if (active && user) router.replace(HOME_PATH);
      })
      .catch(() => {
        // Backend unreachable: show the form, login will surface the error.
      });

    return () => {
      active = false;
    };
  }, [router]);

  return <>{children}</>;
}