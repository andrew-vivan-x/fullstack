// src/auth/components/LogoutButton.tsx
"use client";

import { useState } from "react";

// Must stay under /api/auth: the refresh cookie is only sent there
const LOGOUT_ENDPOINT = "/api/auth/logout";

export default function LogoutButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    setPending(true);
    setFailed(false);
    try {
      const res = await fetch(LOGOUT_ENDPOINT, { method: "POST" });
      if (!res.ok) throw new Error(`Logout failed with status ${res.status}`);
      // Full page load on purpose: it discards the client router cache, so
      // Back can't replay a cached dashboard tree into a redirect chain.
      // Stay pending while navigating.
      window.location.replace("/");
    } catch (error) {
      console.error(error);
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="rounded bg-secondary-soft px-3 py-1.5 text-sm font-medium text-secondary hover:bg-surface-hover disabled:opacity-60"
    >
      {pending ? "Signing out…" : failed ? "Retry logout" : "Log out"}
    </button>
  );
}