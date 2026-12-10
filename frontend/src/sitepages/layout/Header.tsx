"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us/" },
  { label: "Products", href: "/products/" },
];

// Ignore trailing slashes so "/about-us" and "/about-us/" both match
const normalize = (path: string) => path.replace(/\/+$/, "") || "/";

export default function Header() {
  const pathname = normalize(usePathname() ?? "/");

  // The public header isn't shown in the admin area
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  return (
    <header className="w-full border-b border-border bg-background">
      <nav
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4"
        aria-label="Main navigation"
      >
        <Link href="/" className="text-xl font-bold text-primary">
          MyWebsite
        </Link>

        <div className="flex items-center gap-6">
          {navLinks.map((link) => {
            const href = normalize(link.href);
            const isCurrent = pathname === href;
            const isActive =
              isCurrent || (href !== "/" && pathname.startsWith(`${href}/`));

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`text-sm font-medium transition-colors ${
                  isActive ? "text-primary" : "text-secondary hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}