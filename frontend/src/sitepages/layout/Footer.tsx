import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us/" },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms of Service", href: "/terms-of-service/" },
  { label: "Contact Us", href: "/contact-us/" },
];

const socialLinks: { label: string; href: string; icon: IconType }[] = [
  { label: "Facebook", href: "https://facebook.com/", icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com/", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com/", icon: FaLinkedinIn },
  { label: "X", href: "https://x.com/", icon: FaXTwitter },
  { label: "YouTube", href: "https://youtube.com/", icon: FaYoutube },
];

export default function Footer() {
  return (
    <footer className="w-full mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-primary"
          >
            MyWebsite
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            Building connections, creating opportunities, and helping
            businesses grow together.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Quick Links
          </h2>

          <ul className="mt-4 space-y-3">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-secondary transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Contact Us
          </h2>

          <ul className="mt-4 space-y-3 text-sm text-secondary">
            <li>
              <a
                href="mailto:hello@example.com"
                className="transition-colors hover:text-primary"
              >
                hello@example.com
              </a>
            </li>

            <li>
              <a
                href="tel:+919876543210"
                className="transition-colors hover:text-primary"
              >
                +91 98765 43210
              </a>
            </li>

            <li>
              <a
                href="tel:+918765432109"
                className="transition-colors hover:text-primary"
              >
                +91 87654 32109
              </a>
            </li>

            <li>Bengaluru, Karnataka, India</li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Follow Us
          </h2>

          <div className="mt-4 flex flex-wrap gap-3">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background text-secondary transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>

          <p className="mt-4 text-xs leading-5 text-muted">
            Connect with us for updates and announcements.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} MyWebsite. All rights reserved.</p>

          <nav
            aria-label="Legal navigation"
            className="flex flex-wrap gap-x-5 gap-y-2"
          >
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}