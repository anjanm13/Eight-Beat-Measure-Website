"use client";

import { useState } from "react";
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
  Megaphone,
  Heart,
  Link2,
} from "lucide-react";
import type { Announcement, SiteSettings, SocialLinkItem, SocialPlatform } from "@/types";

interface LinksTabProps {
  settings: SiteSettings;
  socials: SocialLinkItem[];
  announcements: Announcement[];
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "facebook", label: "Facebook" },
  { value: "spotify", label: "Spotify" },
  { value: "apple-music", label: "Apple Music" },
  { value: "tiktok", label: "TikTok" },
  { value: "email", label: "Email" },
  { value: "website", label: "Website / Other" },
];

const inputClass =
  "w-full bg-background border border-border-color rounded px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent";

export function LinksTab({
  settings: initialSettings,
  socials: initialSocials,
  announcements: initialAnnouncements,
  onSaved,
  onError,
}: LinksTabProps) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [socials, setSocials] = useState<SocialLinkItem[]>(initialSocials);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);

  const [newAnn, setNewAnn] = useState({ title: "", body: "", link: "", active: true });
  const [busy, setBusy] = useState<string | null>(null);

  const saveDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("donation");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donationEnabled: settings.donationEnabled,
          donationLabel: settings.donationLabel,
          donationDescription: settings.donationDescription,
          donationUrl: settings.donationUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save donation settings.");
      onSaved("Donation link settings updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(null);
    }
  };

  const saveSocials = async () => {
    setBusy("socials");
    try {
      const res = await fetch("/api/admin/socials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ links: socials }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save social links.");
      onSaved("Social links saved.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(null);
    }
  };

  const moveSocial = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= socials.length) return;
    const next = [...socials];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSocials(next);
  };

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("add-ann");
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAnn),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add announcement.");
      setAnnouncements((prev) => [
        ...prev,
        { id: data.id, ...newAnn, link: newAnn.link || undefined },
      ]);
      setNewAnn({ title: "", body: "", link: "", active: true });
      onSaved("Announcement created.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to add announcement.");
    } finally {
      setBusy(null);
    }
  };

  const updateAnnouncement = async (ann: Announcement) => {
    setBusy(`ann-${ann.id}`);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ann),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update announcement.");
      onSaved("Announcement updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update announcement.");
    } finally {
      setBusy(null);
    }
  };

  const deleteAnnouncement = async (id: string) => {
    setBusy(`del-ann-${id}`);
    try {
      const res = await fetch(`/api/admin/announcements?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete announcement.");
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      onSaved("Announcement deleted.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Announcements */}
      <section className="bg-surface border border-border-color rounded-lg p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-border-color pb-3">
          <Megaphone size={18} className="text-accent" />
          <div>
            <h2 className="text-lg font-bold text-text-primary">Homepage Announcement Banner</h2>
            <p className="text-xs text-text-secondary">
              The first active announcement appears right below the hero on the home page.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {announcements.map((ann, idx) => (
            <div
              key={ann.id}
              className="p-4 rounded border border-border-color bg-background/60 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={ann.title}
                  onChange={(e) => {
                    const next = [...announcements];
                    next[idx] = { ...ann, title: e.target.value };
                    setAnnouncements(next);
                  }}
                  placeholder="Headline"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={ann.link ?? ""}
                  onChange={(e) => {
                    const next = [...announcements];
                    next[idx] = { ...ann, link: e.target.value };
                    setAnnouncements(next);
                  }}
                  placeholder="Optional link (e.g. /music or https://...)"
                  className={inputClass}
                />
              </div>
              <textarea
                rows={2}
                value={ann.body}
                onChange={(e) => {
                  const next = [...announcements];
                  next[idx] = { ...ann, body: e.target.value };
                  setAnnouncements(next);
                }}
                placeholder="Announcement body"
                className={inputClass}
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(ann.active)}
                    onChange={(e) => {
                      const next = [...announcements];
                      next[idx] = { ...ann, active: e.target.checked };
                      setAnnouncements(next);
                    }}
                    className="accent-accent"
                  />
                  Visible on homepage
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void updateAnnouncement(ann)}
                    disabled={busy === `ann-${ann.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    {busy === `ann-${ann.id}` ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Save size={12} />
                    )}
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteAnnouncement(ann.id)}
                    disabled={busy === `del-ann-${ann.id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs cursor-pointer"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={addAnnouncement}
          className="pt-4 border-t border-border-color space-y-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Add New Announcement
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newAnn.title}
              onChange={(e) => setNewAnn((a) => ({ ...a, title: e.target.value }))}
              placeholder="Title (e.g. Meltdown 2027 Tickets Live!)"
              className={inputClass}
            />
            <input
              type="text"
              value={newAnn.link}
              onChange={(e) => setNewAnn((a) => ({ ...a, link: e.target.value }))}
              placeholder="Link (optional)"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={newAnn.body}
              onChange={(e) => setNewAnn((a) => ({ ...a, body: e.target.value }))}
              placeholder="Short announcement message"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={busy === "add-ann"}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-surface-elevated border border-border-color hover:border-accent text-text-primary text-xs font-medium shrink-0 cursor-pointer"
            >
              <Plus size={14} />
              Add Announcement
            </button>
          </div>
        </form>
      </section>

      {/* Social Links */}
      <section className="bg-surface border border-border-color rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-color pb-3">
          <div className="flex items-center gap-2">
            <Link2 size={18} className="text-accent" />
            <div>
              <h2 className="text-lg font-bold text-text-primary">Social &amp; Streaming Links</h2>
              <p className="text-xs text-text-secondary">
                Controls both the Contact page links and the icons in the Footer.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSocials((prev) => [
                  ...prev,
                  {
                    id: `new-${Date.now()}`,
                    platform: "website",
                    label: "New Link",
                    handle: "@8beatmeasure",
                    href: "https://",
                    showInFooter: false,
                    sortOrder: prev.length,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-border-color bg-surface-elevated hover:border-accent text-xs text-text-primary cursor-pointer"
            >
              <Plus size={13} />
              Add Link
            </button>
            <button
              type="button"
              onClick={() => void saveSocials()}
              disabled={busy === "socials"}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              {busy === "socials" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              Save Links
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {socials.map((s, idx) => (
            <div
              key={s.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 p-3 rounded border border-border-color bg-background/60 items-center"
            >
              <select
                value={s.platform}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, platform: e.target.value as SocialPlatform };
                  setSocials(next);
                }}
                className={`${inputClass} lg:col-span-2`}
              >
                {PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={s.label}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, label: e.target.value };
                  setSocials(next);
                }}
                placeholder="Label"
                className={`${inputClass} lg:col-span-2`}
              />
              <input
                type="text"
                value={s.handle}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, handle: e.target.value };
                  setSocials(next);
                }}
                placeholder="Handle / Display text"
                className={`${inputClass} lg:col-span-2`}
              />
              <input
                type="text"
                value={s.href}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, href: e.target.value };
                  setSocials(next);
                }}
                placeholder="https://... or mailto:..."
                className={`${inputClass} lg:col-span-3 font-mono text-xs`}
              />
              <label className="lg:col-span-1 flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={s.showInFooter}
                  onChange={(e) => {
                    const next = [...socials];
                    next[idx] = { ...s, showInFooter: e.target.checked };
                    setSocials(next);
                  }}
                  className="accent-accent"
                />
                Footer
              </label>
              <div className="lg:col-span-2 flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => moveSocial(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                  title="Move up"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => moveSocial(idx, 1)}
                  disabled={idx === socials.length - 1}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                  title="Move down"
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setSocials((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer"
                  title="Remove"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Donation Link */}
      <form
        onSubmit={saveDonation}
        className="bg-surface border border-border-color rounded-lg p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-color pb-3">
          <div className="flex items-center gap-2">
            <Heart size={18} className="text-accent" />
            <div>
              <h2 className="text-lg font-bold text-text-primary">Donation Link</h2>
              <p className="text-xs text-text-secondary">
                Displays a Support / Donate card on the Contact page (and optional link in Footer).
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy === "donation"}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            {busy === "donation" ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Save size={13} />
            )}
            Save Donation Settings
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={settings.donationEnabled}
            onChange={(e) =>
              setSettings((s) => ({ ...s, donationEnabled: e.target.checked }))
            }
            className="accent-accent"
          />
          Show Donation section on Contact page
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1.5">
              Button / Heading Label
            </label>
            <input
              type="text"
              value={settings.donationLabel}
              onChange={(e) =>
                setSettings((s) => ({ ...s, donationLabel: e.target.value }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1.5">
              Donation URL (RIT Giving / Venmo / PayPal / etc.)
            </label>
            <input
              type="url"
              value={settings.donationUrl}
              onChange={(e) =>
                setSettings((s) => ({ ...s, donationUrl: e.target.value }))
              }
              placeholder="https://..."
              className={`${inputClass} font-mono text-xs`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1.5">
            Description
          </label>
          <textarea
            rows={2}
            value={settings.donationDescription}
            onChange={(e) =>
              setSettings((s) => ({ ...s, donationDescription: e.target.value }))
            }
            className={inputClass}
          />
        </div>
      </form>
    </div>
  );
}
