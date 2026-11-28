"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Image as ImageIcon,
  Link2,
  Disc3,
  Video,
  Users,
  GraduationCap,
  LogOut,
  ExternalLink,
  QrCode,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type {
  AlumniEntry,
  AlumniFootnote,
  Announcement,
  FeaturedVideo,
  Member,
  MusicSection,
  SiteSettings,
  SocialLinkItem,
} from "@/types";
import type { AdminUser } from "@/lib/auth";
import { GroupLogo } from "@/components/ui/GroupLogo";
import { ImagesTab } from "./ImagesTab";
import { LinksTab } from "./LinksTab";
import { MusicTab } from "./MusicTab";
import { VideosTab } from "./VideosTab";
import { MembersTab } from "./MembersTab";
import { AlumniTab } from "./AlumniTab";

type TabId = "images" | "links" | "music" | "videos" | "members" | "alumni";

interface AdminDashboardProps {
  user: AdminUser;
  settings: SiteSettings;
  socials: SocialLinkItem[];
  announcements: Announcement[];
  musicSections: MusicSection[];
  videos: FeaturedVideo[];
  members: Member[];
  alumni: AlumniEntry[];
  footnotes: AlumniFootnote[];
}

const TABS: { id: TabId; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "images", label: "Images & Banners", Icon: ImageIcon },
  { id: "links", label: "Links & Notices", Icon: Link2 },
  { id: "music", label: "Music & Sections", Icon: Disc3 },
  { id: "videos", label: "Featured Videos", Icon: Video },
  { id: "members", label: "Members", Icon: Users },
  { id: "alumni", label: "Alumni", Icon: GraduationCap },
];

export function AdminDashboard({
  user,
  settings,
  socials,
  announcements,
  musicSections,
  videos,
  members,
  alumni,
  footnotes,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("images");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    if (type === "success") {
      router.refresh();
    }
    setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4000);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-surface border-b lg:border-b-0 lg:border-r border-border-color flex flex-col">
        <div className="p-5 border-b border-border-color flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <GroupLogo size={36} className="h-9 w-9 object-contain shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-text-primary truncate">
                Eight Beat <span className="text-accent">Admin</span>
              </p>
              <p className="text-[11px] font-mono text-text-secondary truncate">
                {user.email}
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation tabs */}
        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible flex-1">
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded text-sm whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-accent text-white font-semibold"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Bottom quick actions */}
        <div className="p-3 border-t border-border-color flex lg:flex-col gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 rounded text-xs text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
          >
            <ExternalLink size={14} />
            View Live Site
          </Link>
          <Link
            href="/qr"
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 rounded text-xs text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
          >
            <QrCode size={14} />
            QR Code Generator
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex items-center gap-2 px-3 py-2 rounded text-xs text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 max-w-6xl w-full mx-auto">
        {toast && (
          <div
            className={`mb-6 px-4 py-3 rounded border text-sm flex items-center gap-2.5 ${
              toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                : "bg-red-500/10 border-red-500/40 text-red-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle size={16} className="text-red-400 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {activeTab === "images" && (
          <ImagesTab
            settings={settings}
            onSaved={(msg) => showToast("success", msg)}
            onError={(msg) => showToast("error", msg)}
          />
        )}

        {activeTab === "links" && (
          <LinksTab
            settings={settings}
            socials={socials}
            announcements={announcements}
            onSaved={(msg) => showToast("success", msg)}
            onError={(msg) => showToast("error", msg)}
          />
        )}

        {activeTab === "music" && (
          <MusicTab
            sections={musicSections}
            onSaved={(msg) => showToast("success", msg)}
            onError={(msg) => showToast("error", msg)}
          />
        )}

        {activeTab === "videos" && (
          <VideosTab
            videos={videos}
            onSaved={(msg) => showToast("success", msg)}
            onError={(msg) => showToast("error", msg)}
          />
        )}

        {activeTab === "members" && (
          <MembersTab
            members={members}
            footnotes={footnotes}
            onSaved={(msg) => showToast("success", msg)}
            onError={(msg) => showToast("error", msg)}
          />
        )}

        {activeTab === "alumni" && (
          <AlumniTab
            settings={settings}
            alumni={alumni}
            footnotes={footnotes}
            onSaved={(msg) => showToast("success", msg)}
            onError={(msg) => showToast("error", msg)}
          />
        )}
      </main>
    </div>
  );
}
