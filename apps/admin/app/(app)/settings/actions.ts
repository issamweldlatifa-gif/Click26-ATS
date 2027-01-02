"use server";

import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { requireStaff } from "../../../lib/session";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function hasImageSignature(file: File, type: string): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = (from: number, len: number) => String.fromCharCode(...head.slice(from, from + len));
  if (type === "image/jpeg") return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (type === "image/png") return ascii(0, 4) === "\x89PNG";
  if (type === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
  return false;
}

export async function saveHero(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");

  const { data: current } = await supabase.from("site_settings").select("value").eq("key", "hero").maybeSingle();
  const value = { ...((current?.value as Record<string, string>) ?? {}) };
  value.title = String(formData.get("title") ?? "").trim();
  value.subtitle = String(formData.get("subtitle") ?? "").trim();
  value.title_fr = String(formData.get("title_fr") ?? "").trim();
  value.subtitle_fr = String(formData.get("subtitle_fr") ?? "").trim();

  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const ext = TYPES[file.type];
    if (!ext || file.size > MAX_BYTES) throw new Error("INVALID_IMAGE");
    // The browser-supplied type can be faked; check the file signature (magic bytes) as well.
    if (!(await hasImageSignature(file, file.type))) throw new Error("INVALID_IMAGE");
    // Shrink oversized uploads while keeping the photo's own proportions: a
    // multi-megapixel phone photo stored at full size makes the hero huge and slow.
    const resized = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
    const path = `hero/${Date.now()}.jpg`;
    const { error: upErr } = await supabase.storage.from("site-assets").upload(
      path,
      new Blob([new Uint8Array(resized)], { type: "image/jpeg" }),
      { contentType: "image/jpeg", upsert: false },
    );
    if (upErr) throw new Error(upErr.message);
    value.image_url = supabase.storage.from("site-assets").getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase.from("site_settings").upsert({ key: "hero", value });
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}

const ROLES = ["admin", "recruiter", "viewer"] as const;

/** Admin only. RLS ("admin update profiles") enforces this too; the check here gives a clear error. */
export async function setStaffRole(formData: FormData) {
  const { supabase, role } = await requireStaff();
  if (role !== "admin") throw new Error("FORBIDDEN");

  const id = String(formData.get("id") ?? "");
  const next = String(formData.get("role") ?? "");
  if (!(ROLES as readonly string[]).includes(next)) throw new Error("INVALID_ROLE");

  const { data: { user } } = await supabase.auth.getUser();
  // Prevents an admin from locking themselves out or removing their own rights by accident.
  if (user?.id === id) throw new Error("CANNOT_CHANGE_OWN_ROLE");

  const { error } = await supabase.from("profiles").update({ role: next }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}
