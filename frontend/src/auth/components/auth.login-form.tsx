// src/auth/components/auth.login-form.tsx
"use client";

import { useState, type FormEvent } from "react";
import { useLogin } from "../auth.hooks";

const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus-visible:border-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700/30 aria-[invalid=true]:border-red-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

export function LoginForm() {
  const { submit, fieldErrors, error, isPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoFocus
          aria-invalid={!!fieldErrors.email}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          className={inputClass}
        />
        {fieldErrors.email && (
          <p id="email-error" className="text-sm text-red-700 dark:text-red-400">{fieldErrors.email}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-controls="password"
            className="rounded text-sm text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-700 dark:text-emerald-400"
          >
            {showPassword ? "Hide password" : "Show password"}
          </button>
        </div>
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={!!fieldErrors.password}
          aria-describedby={fieldErrors.password ? "password-error" : undefined}
          className={inputClass}
        />
        {fieldErrors.password && (
          <p id="password-error" className="text-sm text-red-700 dark:text-red-400">{fieldErrors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-emerald-800 px-4 py-2.5 font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
