// src/app/admin/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { loginSchema, type LoginInput } from "@/auth/auth.schema";

const LOGIN_TOAST_ID = "admin-login";

export default function AdminLoginPage() {
  const router = useRouter();
  // Keeps the button disabled while navigating, after the submit promise resolves
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error(
          res.status === 429
            ? "Too many attempts. Try again later."
            : res.status === 401
              ? "Invalid credentials"
              : "Something went wrong. Please try again.",
          { id: LOGIN_TOAST_ID }
        );
        return;
      }
      // Same id replaces any earlier error toast. The longer duration covers
      // the time the dashboard takes to render after the redirect.
      toast.success("Login successful", { id: LOGIN_TOAST_ID, duration: 3000 });
      setRedirecting(true);
      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.", {
        id: LOGIN_TOAST_ID,
      });
    }
  }

  const busy = isSubmitting || redirecting;

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-4 border rounded-lg p-6"
      >
        <h1 className="text-xl font-semibold">Admin login</h1>

        <div className="space-y-1">
          <input
            type="email"
            maxLength={254}
            autoComplete="username"
            placeholder="Email"
            aria-label="Email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="w-full border rounded px-3 py-2"
            {...register("email")}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="text-sm text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <input
            type="password"
            maxLength={128}
            autoComplete="current-password"
            placeholder="Password"
            aria-label="Password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            className="w-full border rounded px-3 py-2"
            {...register("password")}
          />
          {errors.password && (
            <p id="password-error" role="alert" className="text-sm text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-black text-white py-2 disabled:opacity-50"
        >
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}