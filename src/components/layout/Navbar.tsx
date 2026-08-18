"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GroupLogo } from "@/components/ui/GroupLogo";

const leftLinks = [
  { label: "Music", href: "/music" },
  { label: "Members", href: "/members" },
];

const rightLinks = [
  { label: "Alumni", href: "/alumni" },
  { label: "Contact", href: "/contact" },
];

const navLinks = [...leftLinks, ...rightLinks];

export function Navbar() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastY.current = window.scrollY;

    const update = () => {
      const y = Math.max(window.scrollY, 0);
      const delta = y - lastY.current;
      ticking.current = false;

      // Ignore sub-pixel jitter, and never hide while near the top of the page.
      if (Math.abs(delta) < 5) return;

      setHidden(delta > 0 && y > 120);
      lastY.current = y;
    };

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const linkClass = (href: string) =>
    cn(
      "px-5 py-2.5 rounded-full text-base whitespace-nowrap transition-colors duration-200",
      pathname === href
        ? "bg-white text-background font-semibold"
        : "text-white hover:bg-white/12"
    );

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-6 transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: hidden && !menuOpen ? "translateY(-160%)" : "translateY(0)",
        }}
      >
        <div className="flex items-center gap-2 sm:gap-3 rounded-full bg-surface border border-border-color shadow-xl shadow-black/50 px-5 py-3">
          <nav className="hidden md:flex items-center gap-2">
            {leftLinks.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            ))}
          </nav>

          <Link href="/" aria-label="Eight Beat Measure — home" className="px-4 shrink-0">
            <GroupLogo size={48} className="h-12 w-12 object-contain" />
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {rightLinks.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            className="md:hidden text-white p-2.5 rounded-full hover:bg-white/12"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden transition-all duration-300",
          menuOpen ? "visible" : "invisible pointer-events-none"
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/60 transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setMenuOpen(false)}
        />
        <div
          className={cn(
            "absolute right-0 top-0 bottom-0 w-64 bg-surface border-l border-border-color flex flex-col pt-28 px-4 gap-2 transition-transform duration-300",
            menuOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-4 py-3 rounded-full text-base transition-colors duration-200",
                pathname === link.href
                  ? "bg-white text-background font-semibold"
                  : "text-white hover:bg-white/12"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
