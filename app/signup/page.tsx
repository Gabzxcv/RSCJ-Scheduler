import Link from "next/link";
import { redirect } from "next/navigation";
import { signUpAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/app/components/ThemeToggle";
import { getSignedInProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const { user, profile } = await getSignedInProfile();
  if (user && profile) redirect("/");

  const params = await searchParams;
  return (
    <main className="login-screen">
      <ThemeToggle className="login-theme-toggle" />
      <section className="login-panel">
        <div className="brand-mark">RSCJ</div>
        <p className="eyebrow">RSCJ SCHEDULER</p>
        <h1>Create your account.</h1>
        <p className="muted">Sign up with your email to access the shared schedule.</p>

        {params.error && <div className="notice error" role="alert">{params.error}</div>}
        {params.sent && <div className="notice success" role="status"><b>Check your email.</b><br />Confirm your address, then sign in to continue.</div>}

        {!params.sent && <form action={signUpAction} className="stack-form login-form">
          <label>Your name<input name="display_name" autoComplete="name" maxLength={100} required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
          <label>Confirm password<input name="password_confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>
          <button className="button primary full" type="submit">Create account <span aria-hidden="true">→</span></button>
        </form>}

        <div className="signup-login-link">Already have an account? <Link href="/login">Sign in</Link></div>
        <div className="login-foot"><span className="status-dot online" /> First account: Boss · Later accounts: Secretary</div>
      </section>
      <aside className="login-aside">
        <div className="login-aside-orb orb-one" /><div className="login-aside-orb orb-two" />
        <p className="eyebrow">ONE TEAM · ONE SCHEDULE</p>
        <h2>Set up your team.<br />Keep every trip in sync.</h2>
        <p>The first account becomes the Boss. Later signups become Secretaries and can sign in right away.</p>
        <div className="login-aside-card"><div className="mini-calendar"><span>RSCJ</span><b>✓</b></div><div><b>Workspace access</b><small>Create an account, then sign in</small></div><span className="pill confirmed">Private</span></div>
      </aside>
    </main>
  );
}
