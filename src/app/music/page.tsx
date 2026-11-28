import Image from "next/image";
import { AlbumCard } from "@/components/music/AlbumCard";
import { getMusicSectionsWithReleases, getSiteSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Music · Eight Beat Measure",
};

export default async function MusicPage() {
  const [settings, rawSections] = await Promise.all([
    getSiteSettings(),
    getMusicSectionsWithReleases(true),
  ]);
  const sections = rawSections.filter((s) => s.releases.length > 0);
  const allReleases = sections.flatMap((s) => s.releases);
  const totalTracks = allReleases.reduce((n, a) => n + a.tracks.length, 0);

  return (
    <div>
      {/* Split editorial masthead — distinct from Home & Members */}
      <section className="pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 border-b border-border-color">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
              Discography
            </p>
            <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight text-text-primary leading-[0.98]">
              The{" "}
              <span className="font-display italic font-normal text-accent">
                Catalog
              </span>
            </h1>
            <p className="mt-5 text-text-secondary text-base leading-relaxed max-w-md">
              Studio records, singles, and arrangements capturing every era of Eight Beat Measure.
            </p>

            {/* Concise metadata rail */}
            <dl className="mt-8 pt-6 border-t border-border-color flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                  Releases
                </dt>
                <dd className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
                  {allReleases.length}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                  Tracks
                </dt>
                <dd className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
                  {totalTracks}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                  Sections
                </dt>
                <dd className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
                  {sections.length}
                </dd>
              </div>
            </dl>

            {/* Quick jump pills when multiple sections exist */}
            {sections.length > 1 && (
              <div className="mt-7 flex flex-wrap gap-2">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#section-${section.id}`}
                    className="px-3 py-1.5 rounded-full border border-border-color bg-surface hover:border-border-strong text-xs text-text-secondary hover:text-text-primary transition-colors"
                  >
                    {section.title}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] rounded-sm overflow-hidden bg-surface border border-border-color film-grain">
              <Image
                src={settings.musicHeaderImageUrl}
                alt="Eight Beat Measure performing in concert"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                style={{ objectPosition: settings.musicHeaderImagePosition }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Customizable Music Sections */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-20">
        {sections.map((section) => (
          <section
            key={section.id}
            id={`section-${section.id}`}
            className="scroll-mt-24"
          >
            <div className="pb-5 border-b border-border-color flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-text-secondary text-sm mt-1.5 max-w-2xl">
                    {section.subtitle}
                  </p>
                )}
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary tabular-nums">
                {section.releases.length}{" "}
                {section.releases.length === 1 ? "Release" : "Releases"}
              </span>
            </div>

            <div>
              {section.releases.map((album, i) => (
                <AlbumCard key={album.id} album={album} reversed={i % 2 !== 0} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
