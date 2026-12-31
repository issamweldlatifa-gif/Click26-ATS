import { NextResponse, type NextRequest } from "next/server";
import { getSupabase } from "../../../lib/session";
import { publicAdminUrl } from "../../../lib/origin";

/** Turns the one-time code from the reset email into a session cookie, then continues to `next`. */
export async function GET(request: NextRequest) {
  const origin = publicAdminUrl();
  const code = request.nextUrl.searchParams.get("code");
  const raw = request.nextUrl.searchParams.get("next") ?? "/";
  // Only same-site relative paths; blocks open redirects.
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";

  if (code) {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login/forgot?error=link`);
}
