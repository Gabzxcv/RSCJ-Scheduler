import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");

  // Supabase's default confirmation template returns a PKCE code.
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/login?error=This%20confirmation%20link%20has%20expired%20or%20was%20already%20used.", requestUrl.origin));
    }
    return NextResponse.redirect(new URL(type === "recovery" ? "/set-password" : "/", requestUrl.origin));
  }

  // Token-hash links support both first-time account confirmation and invitations.
  // Destinations are fixed so an email link cannot redirect to an arbitrary site.
  if (!tokenHash || (type !== "invite" && type !== "signup" && type !== "recovery")) {
    return NextResponse.redirect(new URL("/login?error=This%20account%20link%20is%20invalid.", requestUrl.origin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) {
    return NextResponse.redirect(new URL("/login?error=This%20account%20link%20has%20expired%20or%20was%20already%20used.", requestUrl.origin));
  }

  return NextResponse.redirect(new URL(type === "invite" || type === "recovery" ? "/set-password" : "/", requestUrl.origin));
}
