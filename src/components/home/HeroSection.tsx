"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { InteractiveLogo } from "@/components/ui/InteractiveLogo";
import { SoundWave } from "@/components/ui/SoundWave";

// ease-out-expo — decisive start, silky finish
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

export function HeroSection() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(t);
  }, []);

  const stagger = (
    delay: number,
    dir: "up" | "right" = "up"
  ): React.CSSProperties => ({
    opacity: ready ? 1 : 0,
    transform: ready
      ? "translate(0, 0)"
      : dir === "up"
      ? "translateY(28px)"
      : "translateX(28px)",
    transition: `opacity 0.85s ${EASE} ${delay}ms, transform 0.85s ${EASE} ${delay}ms`,
  });

  return (
    <section className="relative min-h-screen flex items-end pb-24 sm:pb-32 overflow-hidden film-grain">
      {/* Real concert photo background */}
      <div className="absolute inset-0">
        <Image
          src="/photos/meltdown-2023-concert.jpg"
          alt="Eight Beat Measure performing"
          fill
          priority
          className="object-cover object-center"
        />
      </div>

      {/* Dark gradient overlay — heavy only at the bottom, where the text sits,
          so the upper two-thirds of the photo stays clearly visible. */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/5" />
      {/* Subtle orange color grade — pushes photo toward brand palette */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-accent/10 mix-blend-overlay" />

      {/* Top corner metadata — like a magazine masthead */}
      <div
        className="absolute top-24 left-4 sm:left-6 right-4 sm:right-6 flex items-start justify-between z-20"
        style={stagger(50)}
      >
        <div className="hidden sm:flex items-center gap-2 text-text-secondary text-[10px] uppercase tracking-[0.3em] font-mono tabular-nums">
          <span>EST. 1987</span>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-12">

          <div>
            <div
              className="flex items-center gap-4 mb-6"
              style={stagger(100)}
            >
              <p className="text-text-secondary text-xs uppercase tracking-[0.25em] hidden sm:inline">
                Rochester Institute of Technology
              </p>
            </div>

            <h1
              className="text-6xl sm:text-8xl font-black leading-[0.9] text-text-primary mb-4"
              style={{ letterSpacing: "-0.04em" }}
            >
              <span className="block" style={stagger(250)}>
                Eight Beat
              </span>
              <span className="block text-accent" style={stagger(380)}>
                Measure
              </span>
            </h1>

            <div
              className="flex flex-wrap gap-4"
              style={stagger(620)}
            >
              <Button href="/music" size="lg">Our Music</Button>
              <Button href="/contact" variant="outline" size="lg">Book Us</Button>
            </div>
          </div>

          {/* Logo — slides in from right */}
          <div
            className="hidden lg:flex items-center justify-center shrink-0"
            style={stagger(300, "right")}
          >
            <InteractiveLogo size={200} />
          </div>

        </div>
      </div>

      {/* Bottom-right scroll hint */}
      <div
        className="absolute bottom-8 right-4 sm:right-6 flex items-center gap-3 text-text-secondary z-10"
        style={stagger(750)}
      >
        <div className="h-px w-8 bg-border-color" />
        <span className="text-xs uppercase tracking-[0.2em]">Scroll</span>
      </div>
    </section>
  );
}
