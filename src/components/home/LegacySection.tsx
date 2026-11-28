import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/ui/FadeIn";

interface LegacySectionProps {
  imageUrl?: string;
  imagePosition?: string;
}

const HIGHLIGHTS = [
  { label: "Founded", value: "1987" },
  { label: "Voicing", value: "TTBB" },
  { label: "Stage", value: "ICCA & Campus" },
];

export function LegacySection({
  imageUrl = "/photos/group-bow-hires.png",
  imagePosition = "50% 50%",
}: LegacySectionProps) {
  return (
    <section className="py-24 sm:py-28 px-4 sm:px-6 border-b border-border-color">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Narrative */}
          <FadeIn className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
              Our Story
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-text-primary leading-[1.06]">
              Nearly four decades of{" "}
              <span className="font-display italic font-normal text-text-primary/90">
                singing together.
              </span>
            </h2>

            <div className="mt-7 space-y-5 text-text-secondary text-base leading-relaxed max-w-xl">
              <p>
                Eight Beat Measure began in 1987 as the RIT Men&apos;s Octet—a faculty-led extension of the RIT Singers. As the ensemble grew past eight voices and took on a new name, the repertoire evolved from barbershop standards to contemporary pop, R&amp;B, and rock.
              </p>
              <p>
                Today we compete in ICCA regionals, cut studio records, and headline our annual Meltdown and Chill Beats concerts at Rochester Institute of Technology. The faces change every semester; the craft doesn&apos;t.
              </p>
            </div>

            {/* Grounded factual rail */}
            <dl className="mt-9 pt-7 border-t border-border-color grid grid-cols-3 gap-6 max-w-lg">
              {HIGHLIGHTS.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-secondary">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-lg sm:text-xl font-semibold text-text-primary tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-9">
              <Button href="/members" variant="outline">
                Meet the Current Roster
                <ArrowRight size={14} />
              </Button>
            </div>
          </FadeIn>

          {/* Editorial framed portrait with clean caption underneath */}
          <FadeIn delay={80} className="lg:col-span-5">
            <figure>
              <div className="relative aspect-[4/5] rounded-sm overflow-hidden bg-surface border border-border-color">
                <Image
                  src={imageUrl}
                  alt="Eight Beat Measure ensemble bow on stage"
                  fill
                  className="object-cover"
                  style={{ objectPosition: imagePosition }}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
              </div>
              <figcaption className="mt-3 flex items-center justify-between text-xs text-text-secondary">
                <span>Eight Beat Measure</span>
                <span className="font-mono text-[11px]">Rochester, NY</span>
              </figcaption>
            </figure>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
