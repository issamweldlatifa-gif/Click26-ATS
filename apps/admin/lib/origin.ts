/**
 * Public URL of this admin app, used to build links in emails and redirects.
 * Behind Render's proxy, request headers can show the internal bind address, so the URL is configured explicitly.
 */
export function publicAdminUrl(): string {
  const url = process.env.APP_PUBLIC_URL;
  if (!url) throw new Error("Missing APP_PUBLIC_URL");
  return url.replace(/\/$/, "");
}
