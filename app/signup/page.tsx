import Link from "next/link";
import { redirect } from "next/navigation";
import { signUpAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/app/components/ThemeToggle";
import { getSignedInProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const { user, profile, supabase } = await getSignedInProfile();
  if (user && profile) redirect("/");

  const params = await searchParams;
  const { data: canBootstrap, error: setupError } = await supabase.rpc("can_bootstrap_boss");

  return (
    <main className="login-screen">
      <ThemeToggle className="login-theme-toggle" />
      <section className="login-panel">
        <div className="brand-mark">RSCJ</div>
        <p className="eyebrow">FIRST-TIME WORKSPACE SETUP</p>
        <h1>Create the Boss account.</h1>
        <p className="muted">Use this screen to register the first account for your schedule workspace.</p>

        {params.error && <div className="notice error" role="alert">{params.error}</div>}
        {params.sent && <div className="notice success" role="status"><b>Check your email.</b><br />Confirm your address, then sign in to finish setting up the workspace.</div>}

        {!params.sent && (setupError ? (
          <div className="notice warning" role="alert">
            First-time signup is not configured yet. Run <code>supabase/migrations/003_public_signup_bootstrap.sql</code> in your Supabase project, then reload this page.
          </div>
        ) : canBootstrap ? (
          <form action={signUpAction} className="stack-form login-form">
            <label>Your name<input name="display_name" autoComplete="name" maxLength={100} required /></label>
            <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label>
            <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
            <label>Confirm password<input name="password_confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>
            <button className="button primary full" type="submit">Create Boss account <span aria-hidden="true">→</span></button>
          </form>
        ) : (
          <div className="notice info" role="status">
            The first Boss account is already set up. For access, ask the Boss to send you an invitation from Team access.
          </div>
        ))}

        <div className="signup-login-link">Already have an account? <Link href="/login">Sign in</Link></div>
        <div className="login-foot"><span className="status-dot online" /> First account only · Team members are invited by the Boss</div>
      </section>
      <aside className="login-aside">
        <div className="login-aside-orb orb-one" /><div className="login-aside-orb orb-two" />
        <p className="eyebrow">START YOUR PRIVATE WORKSPACE</p>
        <h2>Set up your team.<br />Keep every trip in sync.</h2>
        <p>The first account becomes the Boss and can invite the Secretary. New public accounts cannot join after initial setup.</p>
        <div className="login-aside-card"><div className="mini-calendar"><span>RSCJ</span><b>✓</b></div><div><b>Workspace access</b><small>Boss creates and manages team accounts</small></div><span className="pill confirmed">Private</span></div>
      </aside>
    </main>
  );
}
