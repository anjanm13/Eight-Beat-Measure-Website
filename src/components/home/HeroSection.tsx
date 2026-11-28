import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InteractiveLogo } from "@/components/ui/InteractiveLogo";

interface HeroSectionProps {
  imageUrl?: string;
  imagePosition?: string;
}

export function HeroSection({
  imageUrl = "/photos/meltdown-2023-concert.jpg",
  imagePosition = "50% 50%",
}: HeroSectionProps) {
  return (
    <section className="relative min-h-[86vh] flex items-end pt-28 pb-16 sm:pb-24 overflow-hidden film-grain">
      {/* Stage photograph */}
      <div className="absolute inset-0">
        <Image
          src={imageUrl}
          alt="Eight Beat Measure performing live on stage"
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: imagePosition }}
        />
      </div>

      {/* Directional stage lighting scrim — preserves upper photography while ensuring readable type */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/25 to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-12">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-text-secondary mb-5">
              Rochester Institute of Technology · Est. 1987
            </p>

            <h1 className="text-5xl sm:text-7xl lg:text-[5.25rem] font-semibold tracking-tight leading-[0.94] text-text-primary">
              Eight Beat{" "}
              <span className="font-display italic font-normal text-accent">
                Measure
              </span>
            </h1>

            <p className="mt-6 text-text-secondary text-base sm:text-lg leading-relaxed max-w-lg">
              All-vocal TTBB harmony, original arrangements, and live concert performance from Rochester, NY.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href="/music" size="lg">
                Listen to the Catalog
                <ArrowRight size={15} />
              </Button>
              <Button href="/contact" variant="outline" size="lg">
                Book a Performance
              </Button>
            </div>
          </div>

          {/* 3D extruded proximity-reactive logo mark */}
          <div className="hidden lg:flex items-center justify-center shrink-0 pb-2">
            <InteractiveLogo size={188} />
          </div>
        </div>
      </div>
    </section>
  );
}
