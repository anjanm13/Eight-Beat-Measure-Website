"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MemberCard } from "./MemberCard";
import { cn } from "@/lib/utils";
import type { Member } from "@/types";

interface MemberCarouselProps {
  members: Member[];
}

export function MemberCarousel({ members }: MemberCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = members.length;
  const maxIndex = Math.max(0, total - visibleCount);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setVisibleCount(1);
      else if (window.innerWidth < 900) setVisibleCount(2);
      else if (window.innerWidth < 1100) setVisibleCount(3);
      else setVisibleCount(4);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const advance = useCallback(() => {
    setCurrent((c) => (c >= maxIndex ? 0 : c + 1));
  }, [maxIndex]);

  useEffect(() => {
    intervalRef.current = setInterval(advance, 4000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [advance]);

  const resetInterval = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(advance, 4000);
  };

  const prev = () => {
    setCurrent((c) => (c <= 0 ? maxIndex : c - 1));
    resetInterval();
  };

  const next = () => {
    setCurrent((c) => (c >= maxIndex ? 0 : c + 1));
    resetInterval();
  };

  const dotCount = maxIndex + 1;

  return (
    <div className="w-full">
      {/* Cards */}
      <div className="overflow-hidden">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${current} * (224px + 16px)))` }}
        >
          {members.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-6">
        <div className="flex gap-2">
          <button
            onClick={prev}
            className="p-2 rounded border border-border-color text-text-secondary hover:text-accent hover:border-accent transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            className="p-2 rounded border border-border-color text-text-secondary hover:text-accent hover:border-accent transition-colors"
            aria-label="Next"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Dots */}
        <div className="flex gap-1.5">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setCurrent(i);
                resetInterval();
              }}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === current ? "w-5 bg-accent" : "w-1.5 bg-border-color hover:bg-text-secondary"
              )}
              aria-label={`Go to ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
