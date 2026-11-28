import { NextResponse } from "next/server";
import {
  createSessionToken,
  getAllowedAdminEmails,
  getSessionCookieOptions,
  getSiteUrl,
  isDevBypassEnabled,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isDevBypassEnabled()) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const [firstAllowed] = Array.from(getAllowedAdminEmails());
  const email = firstAllowed || "business@8beat.org";
  const token = await createSessionToken({
    email,
    name: "Local Dev Admin",
  });

  const siteUrl = getSiteUrl(request);
  const response = NextResponse.redirect(new URL("/admin", siteUrl), 303);
  response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  return response;
}
