import { requireStaff } from "../../../lib/session";
import { saveHero } from "./actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { supabase, canEdit } = await requireStaff();
  const { data } = await supabase.from("site_settings").select("value").eq("key", "hero").maybeSingle();
  const hero = (data?.value ?? {}) as { title?: string; subtitle?: string; image_url?: string };

  return (
    <>
      <header className="header"><div><h1>الواجهة الرئيسية</h1><p>صورة ونصوص أعلى صفحة الموقع المهني</p></div></header>
      {canEdit ? (
        <form action={saveHero} className="card pad stack">
          <div className="hero-preview" style={{ backgroundImage: `url("${hero.image_url || "/hero.jpeg"}")` }} />
          <label>صورة الخلفية (JPG, PNG, WebP — 5MB كحد أقصى)
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label>العنوان الرئيسي
            <input name="title" defaultValue={hero.title ?? ""} placeholder="شريكك الموثوق في اللوجستيك والتجارة الإلكترونية." />
          </label>
          <label>النص الفرعي
            <textarea name="subtitle" rows={2} defaultValue={hero.subtitle ?? ""} />
          </label>
          <div><button className="btn btn-primary" type="submit">حفظ</button></div>
        </form>
      ) : (
        <p className="err">وضع العرض فقط.</p>
      )}
    </>
  );
}
