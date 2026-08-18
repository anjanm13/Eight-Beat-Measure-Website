import Image from "next/image";
import Link from "next/link";
import { albums } from "@/data/music";
import { FadeIn } from "@/components/ui/FadeIn";
import { SoundWave } from "@/components/ui/SoundWave";

// Album mosaic — every cover, tightly packed. Instant "this is a music group" signal.
export function DiscographyWall() {
  return (
    <section className="py-24 px-4 sm:px-6 border-b border-border-color bg-background">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-10">
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <SoundWave bars={4} height={14} color="var(--accent)" />
                <p className="text-accent text-xs font-semibold uppercase tracking-[0.25em]">
                  Discography · {albums.length} Releases
                </p>
              </div>
              <h2
                className="text-4xl sm:text-5xl font-black text-text-primary"
                style={{ letterSpacing: "-0.02em" }}
              >
                Every record we&apos;ve ever cut.
              </h2>
            </div>
            <Link
              href="/music"
              className="text-text-secondary hover:text-accent text-sm transition-colors flex items-center gap-2 group"
            >
              <span>Browse the catalog</span>
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          </div>
        </FadeIn>

        {/* Album mosaic — 3 columns on mobile, 5 on desktop */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 sm:gap-3">
          {albums.map((album, i) => (
            <Link
              key={album.id}
              href="/music"
              className="group relative aspect-square overflow-hidden rounded-sm bg-surface"
              style={{
                animation: `fade-in-up 0.7s ease ${i * 60}ms both`,
              }}
            >
              <Image
                src={album.coverImageUrl}
                alt={album.title}
                fill
                sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 20vw"
                className="object-cover transition-all duration-500 group-hover:scale-105"
              />
              {/* Hover overlay with title + year */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                <p className="text-accent text-[10px] font-mono tabular-nums">
                  {album.year}
                </p>
                <p className="text-text-primary text-xs sm:text-sm font-semibold leading-tight">
                  {album.title}
                </p>
              </div>
              {/* Catalog number in corner — always visible, faint */}
              <div className="absolute top-1.5 left-1.5 text-[9px] font-mono text-white/40 tabular-nums group-hover:text-white/80 transition-colors">
                {String(i + 1).padStart(2, "0")}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
