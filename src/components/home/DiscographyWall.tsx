import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import type { Album } from "@/types";

interface DiscographyWallProps {
  albums: Album[];
}

export function DiscographyWall({ albums }: DiscographyWallProps) {
  if (albums.length === 0) return null;

  return (
    <section className="py-24 sm:py-28 px-4 sm:px-6 border-b border-border-color">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-12">
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-2.5">
                Discography · {albums.length} Releases
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-text-primary leading-[1.06]">
                Selected{" "}
                <span className="font-display italic font-normal text-text-primary/90">
                  recordings.
                </span>
              </h2>
            </div>

            <Link
              href="/music"
              className="text-text-secondary hover:text-text-primary text-sm transition-colors inline-flex items-center gap-1.5 group"
            >
              <span>Full catalog</span>
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5 text-accent"
              />
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={60}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {albums.map((album) => (
              <Link
                key={album.id}
                href={`/music#${album.id}`}
                className="group block"
              >
                <div className="relative aspect-square overflow-hidden rounded-sm bg-surface border border-border-color group-hover:border-border-strong transition-colors">
                  <Image
                    src={album.coverImageUrl}
                    alt={album.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors truncate">
                    {album.title}
                  </p>
                  {album.year && (
                    <span className="font-mono text-[11px] text-text-secondary tabular-nums shrink-0">
                      {album.year}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
