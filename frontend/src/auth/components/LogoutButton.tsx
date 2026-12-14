// src/auth/components/LogoutButton.tsx
"use client";

import { useLogout } from "../auth.hooks";

export default function LogoutButton() {
  const { signOut, error, isPending } = useLogout();

  return (
    <>
      {error && <span role="alert" className="text-sm text-red-600">{error}</span>}
      <button
        type="button"
        onClick={signOut}
        disabled={isPending}
        className="rounded border px-3 py-1.5 text-sm disabled:opacity-50"
      >
        {isPending ? "Signing out..." : "Log out"}
      </button>
    </>
  );
}