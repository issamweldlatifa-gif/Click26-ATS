import Link from "next/link";
import { getSupabase } from "../../lib/session";
import { ResetForm } from "./ResetForm";

export default async function ResetPasswordPage() {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="centered">
      <div className="login-card">
        <img src="/logo.jpg" alt="Click26" className="login-logo" />
        <h1>كلمة مرور جديدة</h1>
        {user ? (
          <ResetForm />
        ) : (
          <>
            <p className="err">الرابط منتهي أو غير صالح.</p>
            <p><Link href="/login/forgot">اطلب رابطاً جديداً</Link></p>
          </>
        )}
      </div>
    </div>
  );
}
