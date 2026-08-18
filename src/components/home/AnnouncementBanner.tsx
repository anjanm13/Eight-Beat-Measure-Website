"use client";

import { useState } from "react";
import { X, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Announcement } from "@/types";

interface AnnouncementBannerProps {
  announcement: Announcement;
}

export function AnnouncementBanner({ announcement }: AnnouncementBannerProps) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="bg-surface border-b border-border-color border-l-2 border-l-accent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="shrink-0 text-accent text-xs font-bold uppercase tracking-widest">
            Announcement
          </span>
          <span className="text-text-secondary text-sm truncate">
            {announcement.title} — {announcement.body}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {announcement.link && (
            <Link
              href={announcement.link}
              className="text-accent text-sm flex items-center gap-1 hover:gap-2 transition-all"
            >
              Learn more <ArrowRight size={14} />
            </Link>
          )}
          <button
            onClick={() => setVisible(false)}
            className="text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
