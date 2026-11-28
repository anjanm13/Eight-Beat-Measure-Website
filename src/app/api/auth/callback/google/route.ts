import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  getSiteUrl,
  isEmailAllowed,
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const siteUrl = getSiteUrl(request);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError || !code || !returnedState) {
    return NextResponse.redirect(
      new URL(`/admin/login?error=${encodeURIComponent(oauthError || "missing_code")}`, siteUrl)
    );
  }

  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value;

  let storedState: { state: string; codeVerifier: string } | null = null;
  if (rawStateCookie) {
    try {
      storedState = JSON.parse(rawStateCookie);
    } catch {
      storedState = null;
    }
  }

  if (!storedState || storedState.state !== returnedState) {
    return NextResponse.redirect(new URL("/admin/login?error=invalid_state", siteUrl));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/admin/login?error=oauth_not_configured", siteUrl)
    );
  }

  const redirectUri = `${siteUrl}/api/auth/callback/google`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: storedState.codeVerifier,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(
      new URL("/admin/login?error=token_exchange_failed", siteUrl)
    );
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    return NextResponse.redirect(
      new URL("/admin/login?error=missing_access_token", siteUrl)
    );
  }

  const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    return NextResponse.redirect(
      new URL("/admin/login?error=userinfo_failed", siteUrl)
    );
  }

  const profile = (await userRes.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!profile.email || !profile.email_verified || !isEmailAllowed(profile.email)) {
    const res = NextResponse.redirect(
      new URL(
        `/admin/login?error=unauthorized&email=${encodeURIComponent(profile.email || "")}`,
        siteUrl
      )
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  }

  const sessionToken = await createSessionToken({
    email: profile.email,
    name: profile.name,
    picture: profile.picture,
  });

  const response = NextResponse.redirect(new URL("/admin", siteUrl));
  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, getSessionCookieOptions());
  response.cookies.delete(OAUTH_STATE_COOKIE_NAME);

  return response;
}
