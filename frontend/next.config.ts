import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/** Read a comma-separated env var into a clean string array. */
function list(name: string): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

type RemotePattern = {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname?: string;
};

/** Turn a full URL (e.g. http://localhost:8000/media) into an images.remotePatterns entry. */
function toRemotePattern(raw: string): RemotePattern {
  const url = new URL(raw);
  const basePath = url.pathname.replace(/\/+$/, "");
  return {
    protocol: url.protocol.replace(":", "") as "http" | "https",
    hostname: url.hostname,
    ...(url.port && { port: url.port }),
    pathname: `${basePath}/**`,
  };
}

// Cloudinary: scope to your own cloud instead of allowing the whole host
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const remotePatterns: RemotePattern[] = [
  {
    protocol: "https",
    hostname: "res.cloudinary.com",
    ...(cloudName && { pathname: `/${cloudName}/**` }),
  },
  // Any other image origins (Django media in dev, S3/CDN in prod, ...)
  ...list("IMAGE_REMOTE_URLS").map(toRemotePattern),
];

// Optional single-origin CORS for Next's own /api routes
const corsOrigin = process.env.CORS_ALLOWED_ORIGIN;

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  // Hostnames only (no protocol/port). Dev-only setting, ignored in production.
  allowedDevOrigins: list("ALLOWED_DEV_ORIGINS"),

  images: {
    remotePatterns,
    formats: ["image/avif", "image/webp"],
    // Next 16 blocks optimizing images from local/private IPs by default.
    // Enable ONLY in development via .env.development.
    dangerouslyAllowLocalIP: process.env.IMAGES_ALLOW_LOCAL_IP === "true",
  },

  async headers() {
    const headers = [
      { source: "/:path*", headers: securityHeaders },
    ];

    if (corsOrigin) {
      headers.push({
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: corsOrigin },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,PATCH,DELETE,OPTIONS" },
          {
            key: "Access-Control-Allow-Headers",
            value: "Authorization, Content-Type, Accept, X-CSRF-Token, X-Requested-With",
          },
          { key: "Vary", value: "Origin" },
        ],
      });
    }

    return headers;
  },
};

export default nextConfig;