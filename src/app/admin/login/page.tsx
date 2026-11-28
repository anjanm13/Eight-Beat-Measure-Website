import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock, AlertTriangle, ArrowLeft } from "lucide-react";
import { getAdminSession, isDevBypassEnabled } from "@/lib/auth";
import { GroupLogo } from "@/components/ui/GroupLogo";

export const metadata = {
  title: "Admin Sign In · Eight Beat Measure",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized:
    "That Google account is not authorized for this admin console. Sign in with business@8beat.org.",
  oauth_not_configured:
    "Google OAuth credentials (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) are not configured in .env yet.",
  invalid_state: "Sign-in session expired or mismatched. Please try again.",
  token_exchange_failed: "Google sign-in failed while exchanging tokens. Check your OAuth redirect URI.",
  access_denied: "Google sign-in was cancelled.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const errorKey = params.error;
  const deniedEmail = params.email;
  const errorMessage = errorKey
    ? ERROR_MESSAGES[errorKey] || `Sign-in failed (${errorKey}). Please try again.`
    : null;

  const devBypass = isDevBypassEnabled();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface border border-border-color rounded-lg p-8 shadow-2xl shadow-black/60">
        <div className="flex flex-col items-center text-center mb-8">
          <GroupLogo size={56} className="h-14 w-14 object-contain mb-4" />
          <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-accent font-mono mb-2">
            <Lock size={12} />
            Admin Console
          </div>
          <h1 className="text-2xl font-bold text-text-primary">Eight Beat Measure</h1>
          <p className="text-text-secondary text-sm mt-2">
            Sign in with <span className="text-text-primary font-mono">business@8beat.org</span> to manage site content.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-3.5 rounded border border-red-500/40 bg-red-500/10 text-red-200 text-xs leading-relaxed flex gap-2.5 items-start">
            <AlertTriangle size={16} className="shrink-0 text-red-400 mt-0.5" />
            <div>
              <p>{errorMessage}</p>
              {deniedEmail && (
                <p className="mt-1 text-red-300/80 font-mono">
                  Attempted account: {deniedEmail}
                </p>
              )}
            </div>
          </div>
        )}

        <a
          href="/api/auth/google"
          className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded bg-white text-neutral-900 font-semibold text-sm hover:bg-neutral-200 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Sign in with Google
        </a>

        {devBypass && (
          <form action="/api/auth/dev-login" method="POST" className="mt-3">
            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded border border-accent/60 bg-accent/10 text-accent hover:bg-accent/20 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              Local Dev Bypass Sign-In
            </button>
          </form>
        )}

        <div className="mt-8 pt-5 border-t border-border-color flex justify-center">
          <Link
            href="/"
            className="text-text-secondary hover:text-text-primary text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={13} />
            Back to Eight Beat Measure
          </Link>
        </div>
      </div>
    </div>
  );
}
