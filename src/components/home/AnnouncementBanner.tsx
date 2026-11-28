"use client";

import { useState } from "react";
import { X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Announcement } from "@/types";

interface AnnouncementBannerProps {
  announcement: Announcement;
}

export function AnnouncementBanner({ announcement }: AnnouncementBannerProps) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const isExternal = Boolean(announcement.link?.startsWith("http"));

  return (
    <div className="bg-surface border-y border-border-color">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
            aria-hidden="true"
          />
          <p className="text-sm text-text-secondary truncate">
            <span className="text-text-primary font-medium">{announcement.title}</span>
            <span className="mx-2 text-border-strong">—</span>
            <span>{announcement.body}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {announcement.link &&
            (isExternal ? (
              <a
                href={announcement.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline text-xs font-medium inline-flex items-center gap-1"
              >
                Details
                <ArrowUpRight size={13} />
              </a>
            ) : (
              <Link
                href={announcement.link}
                className="text-accent hover:underline text-xs font-medium inline-flex items-center gap-1"
              >
                Listen
                <ArrowUpRight size={13} />
              </Link>
            ))}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="text-text-secondary hover:text-text-primary p-1 -mr-1 transition-colors cursor-pointer"
            aria-label="Dismiss announcement"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
