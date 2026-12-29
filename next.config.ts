import type { NextConfig } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

// Extract origin (protocol + host + port only)
const API_ORIGIN = API_URL ? new URL(API_URL).origin : "";

const securityHeaders = [
  // Prevent clickjacking
  { key: "X-Frame-Options", value: "DENY" },
  // Prevent MIME-type sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Disable legacy XSS auditor (modern browsers ignore it; old ones can misuse it)
  { key: "X-XSS-Protection", value: "0" },
  // Limit referrer info to same-origin when crossing to http
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Restrict browser features not used by this app
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  // Enforce HTTPS for 1 year — only in production where TLS is active
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
  // Content Security Policy
  // Note: 'unsafe-inline' for scripts is required by Next.js inline bootstrapping.
  // Use nonce-based CSP via middleware for stricter enforcement if needed.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js requires 'unsafe-inline' for its bootstrapping scripts
      "script-src 'self' 'unsafe-inline'",
      // Inline styles are used by Next.js and Tailwind
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      // data: for SVG icons, blob: for chart canvas, googleusercontent for Google avatars
      "img-src 'self' data: blob: https://lh3.googleusercontent.com",
      // Allow XHR/fetch to self and backend API
      `connect-src 'self' ${API_ORIGIN}`,
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ]
      .filter(Boolean)
      .join("; "),
  },
];

const nextConfig: NextConfig = {
  async redirects() {
    // Notification emails sent before 2027 link to /settings, which never existed.
    return [{ source: "/settings", destination: "/installningar", permanent: true }];
  },
  async headers() {
    return [
      {
        // Apply to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
