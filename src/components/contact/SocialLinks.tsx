import { Music, ArrowUpRight, Mail } from "lucide-react";

function IconInstagram() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function IconFacebook() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" stroke="none" />
    </svg>
  );
}

function IconSpotify() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.59 14.42a.62.62 0 0 1-.86.21c-2.35-1.44-5.3-1.76-8.79-.96a.62.62 0 1 1-.28-1.22c3.81-.87 7.08-.5 9.72 1.11a.62.62 0 0 1 .21.86zm1.22-2.73a.78.78 0 0 1-1.07.26c-2.69-1.66-6.79-2.14-9.97-1.17a.78.78 0 1 1-.45-1.49c3.63-1.1 8.15-.57 11.24 1.33a.78.78 0 0 1 .25 1.07zm.11-2.85c-3.23-1.92-8.55-2.1-11.63-1.16a.93.93 0 1 1-.54-1.79c3.54-1.07 9.42-.87 13.14 1.34a.93.93 0 1 1-.95 1.6z" />
    </svg>
  );
}

function IconYouTube() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
    </svg>
  );
}

const socials = [
  {
    label: "Instagram",
    handle: "@8beatmeasure",
    href: "https://instagram.com/8beatmeasure",
    Icon: IconInstagram,
    color: "hover:border-pink-500/50 hover:text-pink-400",
  },
  {
    label: "YouTube",
    handle: "@8BeatMeasure",
    href: "https://www.youtube.com/@8BeatMeasure",
    Icon: IconYouTube,
    color: "hover:border-red-500/50 hover:text-red-400",
  },
  {
    label: "Facebook",
    handle: "8beatmeasure",
    href: "https://www.facebook.com/8beatmeasure",
    Icon: IconFacebook,
    color: "hover:border-blue-500/50 hover:text-blue-400",
  },
  {
    label: "Spotify",
    handle: "Eight Beat Measure",
    href: "https://open.spotify.com/artist/1MdOoUcVwqquzHDNiFHvpF",
    Icon: IconSpotify,
    color: "hover:border-green-500/50 hover:text-green-400",
  },
  {
    label: "Apple Music",
    handle: "Eight Beat Measure",
    href: "https://music.apple.com/us/artist/eight-beat-measure/577656562",
    Icon: Music,
    color: "hover:border-pink-400/50 hover:text-pink-300",
  },
  {
    label: "Email",
    handle: "business@8beat.org",
    href: "mailto:business@8beat.org",
    Icon: Mail,
    color: "hover:border-accent/50 hover:text-accent",
  },
];

export function SocialLinks() {
  return (
    <div className="space-y-3">
      {socials.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target={s.href.startsWith("mailto") ? undefined : "_blank"}
          rel="noopener noreferrer"
          className={`flex items-center justify-between p-4 rounded border border-border-color bg-surface transition-all duration-150 group ${s.color}`}
        >
          <div className="flex items-center gap-3">
            <span className="text-text-secondary group-hover:text-inherit transition-colors">
              <s.Icon size={18} />
            </span>
            <div>
              <p className="text-text-primary text-sm font-medium">{s.label}</p>
              <p className="text-text-secondary text-xs">{s.handle}</p>
            </div>
          </div>
          <ArrowUpRight size={14} className="text-border-color group-hover:text-inherit transition-colors" />
        </a>
      ))}
    </div>
  );
}
