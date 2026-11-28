import Image from "next/image";
import { StreamingLinks } from "./StreamingLinks";
import { FadeIn } from "@/components/ui/FadeIn";
import type { Album } from "@/types";
import { cn } from "@/lib/utils";

interface AlbumCardProps {
  album: Album;
  reversed?: boolean;
}

function getSpotifyEmbedUrl(spotifyUrl?: string): string | null {
  if (!spotifyUrl) return null;
  return spotifyUrl.replace(
    "open.spotify.com/album/",
    "open.spotify.com/embed/album/"
  );
}

export function AlbumCard({ album, reversed = false }: AlbumCardProps) {
  const embedUrl = getSpotifyEmbedUrl(album.spotifyUrl);
  const twoColTracks = album.tracks.length >= 7;

  return (
    <article
      id={album.id}
      className={cn(
        "scroll-mt-24 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 py-12 border-b border-border-color items-start",
        reversed && "md:[&>*:first-child]:order-last"
      )}
    >
      {/* Album cover + Spotify preview */}
      <div className="md:col-span-5 flex flex-col gap-4 max-w-sm md:max-w-none w-full mx-auto">
        <div className="relative aspect-square bg-surface rounded-sm overflow-hidden border border-border-color">
          <Image
            src={album.coverImageUrl}
            alt={album.title}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
        </div>

        {embedUrl && (
          <iframe
            title={`${album.title} on Spotify`}
            src={embedUrl}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="rounded-md border border-border-color bg-surface"
          />
        )}
      </div>

      {/* Liner notes */}
      <FadeIn className="md:col-span-7">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary mb-2.5">
          {album.year && <span className="text-accent tabular-nums">{album.year}</span>}
          {album.year && album.tracks.length > 0 && <span>·</span>}
          {album.tracks.length > 0 && (
            <span>
              {album.tracks.length}{" "}
              {album.tracks.length === 1 ? "Track" : "Tracks"}
            </span>
          )}
        </div>

        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary">
          {album.title}
        </h3>

        {album.description && (
          <p className="mt-3 text-text-secondary text-sm sm:text-base leading-relaxed">
            {album.description}
          </p>
        )}

        {album.tracks.length > 0 && (
          <div className="mt-6 pt-5 border-t border-border-color">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-secondary mb-3">
              Tracklist
            </p>
            <ol
              className={cn(
                "grid gap-y-1.5 gap-x-8",
                twoColTracks ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              )}
            >
              {album.tracks.map((track, i) => (
                <li
                  key={`${album.id}-track-${i}`}
                  className="flex items-baseline gap-3 text-sm text-text-secondary"
                >
                  <span className="text-text-secondary/50 font-mono text-xs tabular-nums w-5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-text-primary/90">{track}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <StreamingLinks
          spotifyUrl={album.spotifyUrl}
          appleMusicUrl={album.appleMusicUrl}
          youtubeUrl={album.youtubeUrl}
        />
      </FadeIn>
    </article>
  );
}
