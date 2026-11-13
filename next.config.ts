import type { NextConfig } from "next";

// Backend that /api/* and /uploads/* are proxied to (read at build time). All API calls,
// including banners, go through these rewrites so there is one place to configure it.
const BACKEND_URL = (process.env.BACKEND_URL || "http://127.0.0.1:5050").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // No remotePatterns: next/image is only used for files in /public. Allowing every https host turned
    // the image optimizer into an open proxy that anyone could use to fetch and resize any image.
    // Product/banner images from the backend are rendered with plain <img> and are unaffected.
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          // Other sites can't show our pages in a frame (clickjacking on login/checkout)
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...["/admin/:path*", "/cart", "/checkout", "/orders", "/profile", "/settings", "/wishlist", "/login", "/signup", "/forgot-password", "/reset-password", "/verify-otp"].map(
        (source) => ({ source, headers: noindex })
      ),
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${BACKEND_URL}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
