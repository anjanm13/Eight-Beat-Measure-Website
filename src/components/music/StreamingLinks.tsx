import { Music } from "lucide-react";

interface StreamingLinksProps {
  spotifyUrl?: string;
  appleMusicUrl?: string;
  youtubeUrl?: string;
}

export function StreamingLinks({
  spotifyUrl,
  appleMusicUrl,
  youtubeUrl,
}: StreamingLinksProps) {
  const links = [
    spotifyUrl && { label: "Spotify", href: spotifyUrl, color: "hover:border-green-500 hover:text-green-400" },
    appleMusicUrl && { label: "Apple Music", href: appleMusicUrl, color: "hover:border-pink-500 hover:text-pink-400" },
    youtubeUrl && { label: "YouTube", href: youtubeUrl, color: "hover:border-red-500 hover:text-red-400" },
  ].filter(Boolean) as { label: string; href: string; color: string }[];

  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-color text-text-secondary text-xs transition-colors duration-150 ${link.color}`}
        >
          <Music size={12} />
          {link.label}
        </a>
      ))}
    </div>
  );
}
