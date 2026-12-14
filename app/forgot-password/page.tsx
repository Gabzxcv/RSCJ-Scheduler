import Link from "next/link";
import { requestPasswordResetAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/app/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const params = await searchParams;
  return (
    <main className="login-screen">
      <ThemeToggle className="login-theme-toggle" />
      <section className="login-panel">
        <div className="brand-mark">RSCJ</div>
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1>Reset your password.</h1>
        <p className="muted">Enter the email on your account and we’ll send a secure reset link.</p>
        {params.error && <div className="notice error" role="alert">{params.error}</div>}
        {params.sent ? (
          <div className="notice success" role="status"><b>Check your email.</b><br />If an account matches that address, Supabase will send a password reset link.</div>
        ) : (
          <form action={requestPasswordResetAction} className="stack-form login-form">
            <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label>
            <button className="button primary full" type="submit">Send reset link <span aria-hidden="true">→</span></button>
          </form>
        )}
        <div className="signup-login-link"><Link href="/login">← Back to sign in</Link></div>
        <div className="login-foot"><span className="status-dot online" /> Reset links can only be used once</div>
      </section>
      <aside className="login-aside">
        <div className="login-aside-orb orb-one" /><div className="login-aside-orb orb-two" />
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h2>Get back to your schedule.</h2>
        <p>Use the reset link sent by Supabase to choose a new password. Your trips and workspace records stay in place.</p>
      </aside>
    </main>
  );
}
