import Link from "next/link";
import { Globe, Heart, Mail, Music } from "lucide-react";
import { GroupLogo } from "@/components/ui/GroupLogo";
import type { SocialLinkItem, SocialPlatform } from "@/types";

const navLinks = [
  { label: "Music", href: "/music" },
  { label: "Members", href: "/members" },
  { label: "Alumni", href: "/alumni" },
  { label: "Contact", href: "/contact" },
];

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "instagram":
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
          <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#090807" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "spotify":
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.59 14.42a.62.62 0 0 1-.86.21c-2.35-1.44-5.3-1.76-8.79-.96a.62.62 0 1 1-.28-1.22c3.81-.87 7.08-.5 9.72 1.11a.62.62 0 0 1 .21.86zm1.22-2.73a.78.78 0 0 1-1.07.26c-2.69-1.66-6.79-2.14-9.97-1.17a.78.78 0 1 1-.45-1.49c3.63-1.1 8.15-.57 11.24 1.33a.78.78 0 0 1 .25 1.07zm.11-2.85c-3.23-1.92-8.55-2.1-11.63-1.16a.93.93 0 1 1-.54-1.79c3.54-1.07 9.42-.87 13.14 1.34a.93.93 0 1 1-.95 1.6z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case "apple-music":
      return <Music size={17} />;
    case "email":
      return <Mail size={17} />;
    default:
      return <Globe size={17} />;
  }
}

interface FooterProps {
  socialLinks: SocialLinkItem[];
  donation?: { label: string; url: string };
}

export function Footer({ socialLinks, donation }: FooterProps) {
  return (
    <footer className="border-t border-border-color bg-surface/60 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <GroupLogo size={32} className="h-8 w-8 object-contain" />
              <span className="text-text-primary font-semibold tracking-tight">
                Eight Beat Measure
              </span>
            </Link>
            <p className="mt-3 text-text-secondary text-sm leading-relaxed max-w-xs">
              Rochester Institute of Technology&apos;s premier TTBB a cappella ensemble, singing together since 1987.
            </p>
            {donation && (
              <a
                href={donation.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <Heart size={13} />
                {donation.label}
              </a>
            )}
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary mb-4">
              Explore
            </p>
            <nav className="flex flex-col gap-2.5" aria-label="Footer">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-text-secondary hover:text-text-primary text-sm transition-colors duration-150 w-fit"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary mb-4">
              Connect
            </p>
            <div className="flex flex-wrap gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target={social.href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 rounded-md border border-border-color bg-background/60 flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-border-strong transition-colors duration-150"
                >
                  <PlatformIcon platform={social.platform} />
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-text-secondary">
              Bookings &amp; inquiries:{" "}
              <a
                href="mailto:business@8beat.org"
                className="text-text-primary hover:text-accent transition-colors font-mono"
              >
                business@8beat.org
              </a>
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border-color flex flex-wrap items-center justify-between gap-3 text-xs text-text-secondary">
          <p>© {new Date().getFullYear()} Eight Beat Measure · Rochester, NY</p>
          <div className="flex items-center gap-4">
            <Link
              href="/qr"
              className="text-text-secondary/60 hover:text-text-secondary transition-colors"
            >
              QR Tool
            </Link>
            <Link
              href="/admin"
              className="text-text-secondary/60 hover:text-text-secondary transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
