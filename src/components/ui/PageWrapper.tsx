"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function PageWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Skip on initial mount — SSR already painted the page. Running the
    // opacity-reset here fights the browser's paint and causes a flash while
    // images finish loading. Only animate on subsequent client-side route changes.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const el = ref.current;
    if (!el) return;

    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.transform = "translateY(18px)";

    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition =
          "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
      });
    });

    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <div ref={ref}>{children}</div>;
}
