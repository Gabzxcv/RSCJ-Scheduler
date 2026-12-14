"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/login?error=Enter%20your%20email%20and%20password");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent("Email or password is incorrect")}`);
  redirect("/");
}

export async function signUpAction(formData: FormData) {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("password_confirmation") ?? "");

  if (displayName.length < 2 || displayName.length > 100) {
    redirect(`/signup?error=${encodeURIComponent("Enter a name between 2 and 100 characters.")}`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`/signup?error=${encodeURIComponent("Enter a valid email address.")}`);
  }
  if (password.length < 8) {
    redirect(`/signup?error=${encodeURIComponent("Use a password with at least 8 characters.")}`);
  }
  if (password !== confirmation) {
    redirect(`/signup?error=${encodeURIComponent("The passwords do not match.")}`);
  }

  const supabase = await createClient();
  const { data: canBootstrap, error: bootstrapError } = await supabase.rpc("can_bootstrap_boss");
  if (bootstrapError) {
    redirect(`/signup?error=${encodeURIComponent("First-time signup is not configured. Apply migration 003_public_signup_bootstrap.sql, then try again.")}`);
  }
  if (!canBootstrap) {
    redirect("/signup");
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: displayName },
      emailRedirectTo: `${siteUrl}/auth/confirm?type=signup`,
    },
  });
  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  if (!data.user) redirect(`/signup?error=${encodeURIComponent("Supabase did not return a new account.")}`);
  if (data.session) redirect("/");
  redirect("/signup?sent=1");
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`/forgot-password?error=${encodeURIComponent("Enter a valid email address.")}`);
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/confirm?type=recovery`,
  });
  if (error) {
    redirect(`/forgot-password?error=${encodeURIComponent("Could not send the reset email. Check Supabase email and redirect settings, then try again.")}`);
  }
  redirect("/forgot-password?sent=1");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function setPasswordAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("password_confirmation") ?? "");
  if (password.length < 8) {
    redirect(`/set-password?error=${encodeURIComponent("Use a password with at least 8 characters.")}`);
  }
  if (password !== confirmation) {
    redirect(`/set-password?error=${encodeURIComponent("The passwords do not match.")}`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?error=${encodeURIComponent("Your password setup or reset link has expired. Request a new reset link or ask the Boss to send a new invitation.")}`);

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(`/set-password?error=${encodeURIComponent(error.message)}`);
  redirect("/");
}
