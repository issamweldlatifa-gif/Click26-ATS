import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="centered">
      <div className="login-card">
        <img src="/logo.jpg" alt="Click26" className="login-logo" />
        <h1>تسجيل دخول الموظفين</h1>
        <p className="muted">هذه الصفحة مخصّصة لفريق التوظيف فقط.</p>
        <LoginForm />
      </div>
    </div>
  );
}
