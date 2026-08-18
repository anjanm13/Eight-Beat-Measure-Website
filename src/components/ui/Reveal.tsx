"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "left" | "up";
}

// Wraps any element with a clip-path reveal animation triggered on scroll into view.
// Direction "left": curtain sweeps from right to left (good for photos).
// Direction "up": clips from bottom up (good for tall images).
//
// The clip-path lives on an inner element, never on the observed one. Clipping the
// observed element collapses its visible area to zero, which drives intersectionRatio
// to 0 — the observer then can never cross its threshold and the content stays hidden
// forever. That also starves any lazy <img> inside, since an invisible image is never
// fetched by the browser.
export function Reveal({
  children,
  className,
  delay = 0,
  direction = "left",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const initial =
      direction === "left" ? "inset(0 100% 0 0)" : "inset(100% 0 0 0)";

    inner.style.clipPath = initial;
    inner.style.transition = "none";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            inner.style.transition = `clip-path 1s cubic-bezier(0.16, 1, 0.3, 1), transform 1s cubic-bezier(0.16, 1, 0.3, 1)`;
            inner.style.clipPath = "inset(0 0% 0 0)";
          }, delay);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, direction]);

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
