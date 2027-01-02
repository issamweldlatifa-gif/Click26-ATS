import { securityHeaders } from "../../packages/shared/src/securityHeaders.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["*.e2b.app"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  transpilePackages: ["@click26/db", "@click26/shared", "@click26/ui"],
  poweredByHeader: false,
  serverExternalPackages: ["sharp"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Preview-only: with CLICK26_PROTOTYPE_PREVIEW=1 (sandbox dev), the root
  // path serves the design prototype instead of the Supabase-backed
  // dashboard (no env/session needed). Inert in production.
  async rewrites() {
    // beforeFiles: must win over the existing "/" dashboard page.
    return process.env.CLICK26_PROTOTYPE_PREVIEW === "1"
      ? { beforeFiles: [{ source: "/", destination: "/prototype" }] }
      : { beforeFiles: [] };
  },
};
export default nextConfig;
