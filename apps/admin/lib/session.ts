import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createCookieClient } from "@click26/db";
export { getAdminLocale } from "./locale";
import { STAFF_ROLES, type StaffRole } from "@click26/shared";

export async function getSupabase() {
  return createCookieClient(await cookies());
}

/** Every protected page and action goes through this. RLS still enforces access in the database. */
export async function requireStaff() {
  const supabase = await getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const role = (profile?.role ?? null) as StaffRole | null;
  const isStaff = !!role && (STAFF_ROLES as readonly string[]).includes(role);
  return {
    supabase,
    role: isStaff ? role : null,
    canEdit: role === "admin" || role === "recruiter",
    fullName: profile?.full_name ?? "",
    name: profile?.full_name || profile?.email || user.email || "",
  };
}
