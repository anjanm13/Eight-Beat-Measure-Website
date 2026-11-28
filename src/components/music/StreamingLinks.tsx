import { ArrowUpRight } from "lucide-react";

interface StreamingLinksProps {
  spotifyUrl?: string;
  appleMusicUrl?: string;
  youtubeUrl?: string;
}

function SpotifyGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.59 14.42a.62.62 0 0 1-.86.21c-2.35-1.44-5.3-1.76-8.79-.96a.62.62 0 1 1-.28-1.22c3.81-.87 7.08-.5 9.72 1.11a.62.62 0 0 1 .21.86zm1.22-2.73a.78.78 0 0 1-1.07.26c-2.69-1.66-6.79-2.14-9.97-1.17a.78.78 0 1 1-.45-1.49c3.63-1.1 8.15-.57 11.24 1.33a.78.78 0 0 1 .25 1.07zm.11-2.85c-3.23-1.92-8.55-2.1-11.63-1.16a.93.93 0 1 1-.54-1.79c3.54-1.07 9.42-.87 13.14 1.34a.93.93 0 1 1-.95 1.6z" />
    </svg>
  );
}

function AppleMusicGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function YouTubeGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#090807" />
    </svg>
  );
}

export function StreamingLinks({
  spotifyUrl,
  appleMusicUrl,
  youtubeUrl,
}: StreamingLinksProps) {
  const links = [
    spotifyUrl && { label: "Spotify", href: spotifyUrl, Icon: SpotifyGlyph },
    appleMusicUrl && { label: "Apple Music", href: appleMusicUrl, Icon: AppleMusicGlyph },
    youtubeUrl && { label: "YouTube", href: youtubeUrl, Icon: YouTubeGlyph },
  ].filter(Boolean) as {
    label: string;
    href: string;
    Icon: React.ComponentType;
  }[];

  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-6">
      {links.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-border-color bg-surface hover:border-border-strong hover:text-text-primary text-text-secondary text-xs font-medium transition-colors duration-150 group"
        >
          <Icon />
          <span>{label}</span>
          <ArrowUpRight
            size={12}
            className="text-text-secondary/60 group-hover:text-accent transition-colors"
          />
        </a>
      ))}
    </div>
  );
}
