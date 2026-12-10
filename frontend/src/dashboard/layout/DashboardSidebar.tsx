"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

type NavItem = {
  label: string;
  href: string;
  /** Folder name directly under app/admin/dashboard; null is the dashboard page itself */
  segment: string | null;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", segment: null },
  { label: "Products", href: "/admin/dashboard/products", segment: "products" },
];

export default function DashboardSidebar() {
  // Read from the router's route tree, relative to the dashboard layout
  const activeSegment = useSelectedLayoutSegment();

  return (
    <nav
      aria-label="Dashboard"
      className="border-b md:border-b-0 md:border-r bg-surface md:w-56 md:shrink-0"
    >
      <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col md:p-3">
        {NAV_ITEMS.map(({ label, href, segment }) => {
          const active = activeSegment === segment;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-secondary hover:bg-surface-hover"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}