import { securityHeaders } from "../../packages/shared/src/securityHeaders.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["*.e2b.app"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  transpilePackages: ["@click26/db", "@click26/shared", "@click26/ui"],
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/**" }] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Logos and the hero photo: cache for a day in the browser and on the CDN.
      { source: "/:file(.*\\.(?:png|jpe?g|webp))", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
};
export default nextConfig;
