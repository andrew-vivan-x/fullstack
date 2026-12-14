// src/app/admin/login/page.tsx
import type { Metadata } from "next";
import { LoginForm } from "@/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-stone-100 px-4 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <div className="w-full max-w-sm border-t-4 border-emerald-800 bg-white p-8 shadow-sm dark:bg-stone-900">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mb-6 mt-1 text-sm text-stone-600 dark:text-stone-400">
          Only administrator accounts can sign in here.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
