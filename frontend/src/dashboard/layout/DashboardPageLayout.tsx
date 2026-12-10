// src/dashboard/layout/DashboardPageLayout.tsx
import Link from "next/link";
import type { ReactNode } from "react";

// Static class names so Tailwind can see them
const WIDTHS = {
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
  "6xl": "max-w-6xl",
  full: "",
} as const;

export function DashboardPageLayout({
  title,
  subtitle,
  action,
  back,
  width = "full",
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  back?: { href: string; label: string };
  width?: keyof typeof WIDTHS;
  children: ReactNode;
}) {
  return (
    // No mx-auto: content stays left-aligned next to the sidebar
    <div
      className={`min-h-full p-4 sm:p-5 md:p-6 lg:p-8 xl:p-10 ${WIDTHS[width]}`}
    >
      {back && (
        <Link
          href={back.href}
          className="mb-3 inline-block text-sm text-gray-500 hover:text-gray-900"
        >
          {back.label}
        </Link>
      )}

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-lg font-medium tracking-tight text-gray-900 sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 max-w-2xl break-words text-sm leading-relaxed text-gray-500">
              {subtitle}
            </p>
          )}
        </div>

        {action && (
          <div className="flex w-full shrink-0 flex-wrap items-center justify-start gap-2.5 sm:justify-end md:w-auto [&>*]:w-full sm:[&>*]:w-auto">
            {action}
          </div>
        )}
      </div>

      <div>{children}</div>
    </div>
  );
}