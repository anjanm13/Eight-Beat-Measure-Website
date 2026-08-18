import Link from "next/link";

const navLinks = [
  { label: "Music", href: "/music" },
  { label: "Members", href: "/members" },
  { label: "Alumni", href: "/alumni" },
  { label: "Contact", href: "/contact" },
];

function IconInstagram() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function IconYoutube() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
    </svg>
  );
}

function IconFacebook() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/8beatmeasure", Icon: IconInstagram },
  { label: "YouTube", href: "https://www.youtube.com/@8BeatMeasure", Icon: IconYoutube },
  { label: "Facebook", href: "https://www.facebook.com/8beatmeasure", Icon: IconFacebook },
];

export function Footer() {
  return (
    <footer className="border-t border-border-color bg-surface mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="text-text-primary font-bold text-base">
              Eight Beat<span className="text-accent"> Measure</span>
            </p>
            <p className="mt-2 text-text-secondary text-sm leading-relaxed">
              RIT&apos;s premier TTBB a cappella group
            </p>
          </div>

          <div>
            <p className="text-text-secondary text-xs uppercase tracking-widest mb-3">
              Navigate
            </p>
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-text-secondary hover:text-text-primary text-sm transition-colors duration-150"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <p className="text-text-secondary text-xs uppercase tracking-widest mb-3">
              Follow Along
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="text-text-secondary hover:text-accent transition-colors duration-150"
                >
                  <social.Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border-color">
          <p className="text-text-secondary text-xs">
            © {new Date().getFullYear()} Eight Beat Measure · Rochester Institute of Technology
          </p>
        </div>
      </div>
    </footer>
  );
}
