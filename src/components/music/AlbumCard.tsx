import Image from "next/image";
import { StreamingLinks } from "./StreamingLinks";
import { Reveal } from "@/components/ui/Reveal";
import { FadeIn } from "@/components/ui/FadeIn";
import type { Album } from "@/types";
import { cn } from "@/lib/utils";

interface AlbumCardProps {
  album: Album;
  reversed?: boolean;
}

// https://open.spotify.com/album/{id} → https://open.spotify.com/embed/album/{id}
function getSpotifyEmbedUrl(spotifyUrl?: string): string | null {
  if (!spotifyUrl) return null;
  return spotifyUrl.replace("open.spotify.com/album/", "open.spotify.com/embed/album/");
}

export function AlbumCard({ album, reversed = false }: AlbumCardProps) {
  const embedUrl = getSpotifyEmbedUrl(album.spotifyUrl);

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 gap-8 py-12 border-b border-border-color items-start",
        reversed && "md:[&>*:first-child]:order-last"
      )}
    >
      {/* Album cover with clip-path reveal */}
      <div className="flex flex-col gap-4">
        <Reveal className="max-w-sm mx-auto w-full">
          <div className="relative aspect-square bg-surface rounded overflow-hidden">
            <Image
              src={album.coverImageUrl}
              alt={album.title}
              fill
              className="object-cover"
            />
          </div>
        </Reveal>

        {/* Spotify embed player — 30s previews for every track */}
        {embedUrl && (
          <div className="max-w-sm mx-auto w-full">
            <iframe
              title={`${album.title} on Spotify`}
              src={embedUrl}
              width="100%"
              height="152"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              style={{ borderRadius: "12px" }}
            />
          </div>
        )}
      </div>

      <FadeIn>
        <p className="text-accent text-xs font-semibold uppercase tracking-widest mb-2">
          {album.year}
        </p>
        <h3 className="text-2xl font-bold text-text-primary mb-3">{album.title}</h3>
        <p className="text-text-secondary text-sm leading-relaxed mb-5">
          {album.description}
        </p>

        {album.tracks.length > 0 && (
          <div className="mb-5">
            <p className="text-text-secondary text-xs uppercase tracking-wider mb-2">
              Tracklist
            </p>
            <ul className="space-y-1">
              {album.tracks.map((track, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                  <span className="text-accent/60 font-mono text-xs mt-0.5 w-4 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {track}
                </li>
              ))}
            </ul>
          </div>
        )}

        <StreamingLinks
          spotifyUrl={album.spotifyUrl}
          appleMusicUrl={album.appleMusicUrl}
          youtubeUrl={album.youtubeUrl}
        />
      </FadeIn>
    </div>
  );
}
