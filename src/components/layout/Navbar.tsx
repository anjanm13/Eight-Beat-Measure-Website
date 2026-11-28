"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GroupLogo } from "@/components/ui/GroupLogo";

const navLinks = [
  { label: "Music", href: "/music" },
  { label: "Members", href: "/members" },
  { label: "Alumni", href: "/alumni" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenPath(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-colors duration-200",
          scrolled || menuOpen
            ? "bg-background/85 backdrop-blur-md border-b border-border-color"
            : "bg-gradient-to-b from-background/80 via-background/35 to-transparent border-b border-transparent"
        )}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-3 group shrink-0"
            aria-label="Eight Beat Measure — home"
          >
            <GroupLogo size={32} className="h-8 w-8 object-contain" />
            <div className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight text-text-primary">
                Eight Beat Measure
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-text-secondary mt-0.5 hidden sm:inline">
                RIT · Est. 1987
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-3.5 py-2 text-sm transition-colors duration-150",
                    active
                      ? "text-text-primary font-medium"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute left-3.5 right-3.5 bottom-0.5 h-px bg-accent" />
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            className="md:hidden text-text-primary p-2 -mr-2 rounded-md hover:bg-surface-elevated transition-colors cursor-pointer"
            onClick={() => setMenuOpenPath((p) => (p === pathname ? null : pathname))}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile navigation overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden transition-opacity duration-200",
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-xs"
          onClick={() => setMenuOpenPath(null)}
        />
        <nav
          aria-label="Mobile"
          className={cn(
            "absolute right-0 top-16 bottom-0 w-72 bg-background border-l border-border-color p-6 flex flex-col gap-1 transition-transform duration-200",
            menuOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-3 rounded-md text-base transition-colors flex items-center justify-between",
                  active
                    ? "bg-surface text-text-primary font-medium"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface/60"
                )}
              >
                <span>{link.label}</span>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
