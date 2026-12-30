/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["*.e2b.app"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  transpilePackages: ["@click26/db", "@click26/shared", "@click26/ui"],
};
export default nextConfig;
