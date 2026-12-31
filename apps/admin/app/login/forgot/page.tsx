import Link from "next/link";
import { ForgotForm } from "./ForgotForm";

export default function ForgotPage() {
  return (
    <div className="centered">
      <div className="login-card">
        <img src="/logo.jpg" alt="Click26" className="login-logo" />
        <h1>نسيت كلمة المرور</h1>
        <p className="muted">أدخل بريدك المهني وسنرسل لك رابطاً لاختيار كلمة مرور جديدة.</p>
        <ForgotForm />
        <p><Link href="/login">العودة لتسجيل الدخول</Link></p>
      </div>
    </div>
  );
}
