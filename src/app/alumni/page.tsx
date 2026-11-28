import Image from "next/image";
import { AlumniTable } from "@/components/alumni/AlumniTable";
import { getAlumniWithFootnotes, getSiteSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Alumni · Eight Beat Measure",
};

export default async function AlumniPage() {
  const [settings, { alumni, footnotes }] = await Promise.all([
    getSiteSettings(),
    getAlumniWithFootnotes(),
  ]);
  const yearsActive = new Date().getFullYear() - 1987;

  return (
    <div>
      {/* Editorial heritage masthead */}
      <section className="pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 border-b border-border-color">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
              Since 1987 · 8B4L
            </p>
            <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight text-text-primary leading-[0.98]">
              Our{" "}
              <span className="font-display italic font-normal text-accent">
                Alumni
              </span>
            </h1>
            <p className="mt-5 text-text-secondary text-base leading-relaxed">
              Eight Beat Measure wouldn&apos;t exist without the generations of singers, arrangers, and officers who built it.
            </p>

            <dl className="mt-8 pt-6 border-t border-border-color flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                  Listed Alumni
                </dt>
                <dd className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
                  {alumni.length}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                  Years Running
                </dt>
                <dd className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
                  {yearsActive}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] rounded-sm overflow-hidden bg-surface border border-border-color">
              <Image
                src={settings.alumniHeaderImageUrl}
                alt="Eight Beat Measure alumni gathering"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
                style={{ objectPosition: settings.alumniHeaderImagePosition }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-14">
        {/* Optional Alumni Appreciation Banner */}
        {settings.alumniBannerEnabled && (
          <section className="bg-surface border border-border-color rounded-md overflow-hidden">
            <div
              className={`grid grid-cols-1 ${
                settings.alumniBannerImageUrl ? "md:grid-cols-12" : ""
              } items-stretch`}
            >
              <div
                className={`p-7 sm:p-10 ${
                  settings.alumniBannerImageUrl ? "md:col-span-7" : ""
                }`}
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
                  {settings.alumniBannerSemester || "Alumni Appreciation"}
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary mb-3">
                  {settings.alumniBannerTitle}
                </h2>
                <p className="text-text-secondary text-sm sm:text-base leading-relaxed whitespace-pre-line max-w-2xl">
                  {settings.alumniBannerBody}
                </p>
              </div>
              {settings.alumniBannerImageUrl && (
                <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto min-h-[240px] bg-background border-t md:border-t-0 md:border-l border-border-color">
                  <Image
                    src={settings.alumniBannerImageUrl}
                    alt={settings.alumniBannerTitle}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                </div>
              )}
            </div>
          </section>
        )}

        <AlumniTable alumni={alumni} footnotes={footnotes} />
      </div>
    </div>
  );
}
