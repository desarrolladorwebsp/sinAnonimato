import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 90], unoptimized: staticExport },
  outputFileTracingIncludes: { "/api/authorizations/*": ["./src/assets/fonts/*.woff"] },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        { key: "Content-Security-Policy", value: "object-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'" },
      ],
    }, ...["/autorizacion/:path*", "/admin/:path*", "/api/authorizations/:path*", "/api/auth/:path*", "/api/internal/:path*", "/api/contacto"].map(source => ({
      source,
      headers: [
        { key: "Cache-Control", value: "private, no-store, max-age=0" },
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Content-Security-Policy", value: "object-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'" },
      ],
    }))];
  },
  ...(staticExport
    ? {
        output: "export" as const,
      }
    : {}),
};

export default nextConfig;
