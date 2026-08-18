import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/ui/FadeIn";
import { Reveal } from "@/components/ui/Reveal";

export function LegacySection() {
  return (
    <section className="py-24 px-4 sm:px-6 border-b border-border-color overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — copy */}
          <FadeIn>
            <h2
              className="text-4xl sm:text-5xl font-black text-text-primary leading-[1.05] mb-8"
              style={{ letterSpacing: "-0.02em" }}
            >
              Our Story<br />
              <span className="font-display italic text-accent">Through the years</span>
            </h2>
            <p className="text-text-secondary text-base leading-relaxed mb-6">
              Eight Beat Measure started in 1987 as the RIT Men&apos;s Octet — a faculty-led extension of the RIT Singers. Over time, the group evolved, grew past eight members, and took on a new name. The music changed. The people changed. The commitment to singing together didn&apos;t.
            </p>
            <p className="text-text-secondary text-base leading-relaxed mb-10">
              We compete in ICCA regionals, record studio releases, perform at our annual Meltdown and Chill Beats concerts, and keep showing up every semester. We are almost certainly the group on campus that still gets this excited about a key change.
            </p>
            <Button href="/members" variant="outline">
              Meet the Group
            </Button>
          </FadeIn>

          {/* Right — real group photo with editorial framing */}
          <Reveal>
            <div className="relative">
              {/* Catalog label above photo — music-industry aesthetic */}
              <div className="relative aspect-[4/5] rounded-sm overflow-hidden bg-surface border border-border-color film-grain">
                <Image
                  src="/photos/group-bow-hires.png"
                  alt="Eight Beat Measure group photo"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                {/* Bottom gradient for caption */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/85 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between">
                  <div>
                    <p className="text-text-primary text-sm font-semibold">
                      Eight Beat Measure
                    </p>
                    <p className="text-text-secondary text-xs uppercase tracking-widest">
                      Rochester Institute of Technology
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}
