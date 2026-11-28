"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Sparkles,
  Loader2,
  Edit3,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import type { Album, MusicSection } from "@/types";
import { ImageUploadField } from "./ImageUploadField";

interface MusicTabProps {
  sections: MusicSection[];
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const inputClass =
  "w-full bg-background border border-border-color rounded px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent";

interface ReleaseFormState {
  id?: string;
  sectionId: string;
  title: string;
  year: string;
  description: string;
  coverImageUrl: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
  tracksText: string;
}

export function MusicTab({
  sections: initialSections,
  onSaved,
  onError,
}: MusicTabProps) {
  const [sections, setSections] = useState<MusicSection[]>(initialSections);
  const [newSection, setNewSection] = useState({ title: "", subtitle: "" });
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingRelease, setEditingRelease] = useState<ReleaseFormState | null>(null);

  const [importUrl, setImportUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const [importNote, setImportNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const openNewRelease = (sectionId: string) => {
    setImportUrl("");
    setImportNote(null);
    setEditingRelease({
      sectionId,
      title: "",
      year: String(new Date().getFullYear()),
      description: "",
      coverImageUrl: "/albums/echoes.jpg",
      spotifyUrl: "",
      appleMusicUrl: "",
      youtubeUrl: "",
      tracksText: "",
    });
  };

  const openEditRelease = (release: Album, sectionId: string) => {
    setImportUrl("");
    setImportNote(null);
    setEditingRelease({
      id: release.id,
      sectionId: release.sectionId || sectionId,
      title: release.title,
      year: release.year ? String(release.year) : "",
      description: release.description,
      coverImageUrl: release.coverImageUrl,
      spotifyUrl: release.spotifyUrl ?? "",
      appleMusicUrl: release.appleMusicUrl ?? "",
      youtubeUrl: release.youtubeUrl ?? "",
      tracksText: release.tracks.join("\n"),
    });
  };

  const handleImportUrl = async () => {
    if (!importUrl.trim() || !editingRelease) return;
    setImporting(true);
    setImportNote(null);
    try {
      const res = await fetch("/api/admin/import-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: importUrl.trim(), saveCoverLocally: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed.");

      setEditingRelease((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          title: data.title || prev.title,
          year: data.year ? String(data.year) : prev.year,
          coverImageUrl: data.coverImageUrl || prev.coverImageUrl,
          spotifyUrl: data.spotifyUrl || prev.spotifyUrl,
          youtubeUrl: data.youtubeUrl || prev.youtubeUrl,
          tracksText:
            Array.isArray(data.tracks) && data.tracks.length > 0
              ? data.tracks.join("\n")
              : prev.tracksText,
        };
      });
      setImportNote(data.note || "Metadata imported successfully.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setImporting(false);
    }
  };

  const saveRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRelease) return;
    setBusy("save-release");
    try {
      const tracks = editingRelease.tracksText
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        id: editingRelease.id,
        sectionId: editingRelease.sectionId,
        title: editingRelease.title,
        year: editingRelease.year ? Number(editingRelease.year) : null,
        description: editingRelease.description,
        coverImageUrl: editingRelease.coverImageUrl,
        spotifyUrl: editingRelease.spotifyUrl || null,
        appleMusicUrl: editingRelease.appleMusicUrl || null,
        youtubeUrl: editingRelease.youtubeUrl || null,
        tracks,
      };
      const isEdit = Boolean(editingRelease.id);
      const res = await fetch("/api/admin/music/releases", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save release.");

      const savedRelease: Album = {
        id: isEdit ? editingRelease.id! : data.id,
        sectionId: payload.sectionId,
        title: payload.title,
        year: payload.year ?? undefined,
        description: payload.description,
        coverImageUrl: payload.coverImageUrl,
        spotifyUrl: payload.spotifyUrl ?? undefined,
        appleMusicUrl: payload.appleMusicUrl ?? undefined,
        youtubeUrl: payload.youtubeUrl ?? undefined,
        tracks,
      };

      setSections((prev) =>
        prev.map((sec) => {
          const withoutOld = sec.releases.filter((r) => r.id !== savedRelease.id);
          if (sec.id !== savedRelease.sectionId) {
            return { ...sec, releases: withoutOld };
          }
          if (isEdit && sec.releases.some((r) => r.id === savedRelease.id)) {
            return {
              ...sec,
              releases: sec.releases.map((r) =>
                r.id === savedRelease.id ? savedRelease : r
              ),
            };
          }
          return { ...sec, releases: [savedRelease, ...withoutOld] };
        })
      );

      setEditingRelease(null);
      onSaved(isEdit ? "Release updated." : "New release added.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save release.");
    } finally {
      setBusy(null);
    }
  };

  const deleteRelease = async (sectionId: string, releaseId: string) => {
    if (!window.confirm("Delete this release from the catalog?")) return;
    setBusy(`del-rel-${releaseId}`);
    try {
      const res = await fetch(
        `/api/admin/music/releases?id=${encodeURIComponent(releaseId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete release.");
      setSections((prev) =>
        prev.map((s) =>
          s.id === sectionId
            ? { ...s, releases: s.releases.filter((r) => r.id !== releaseId) }
            : s
        )
      );
      onSaved("Release deleted.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete release.");
    } finally {
      setBusy(null);
    }
  };

  const moveRelease = async (sectionId: string, idx: number, dir: -1 | 1) => {
    const sec = sections.find((s) => s.id === sectionId);
    if (!sec) return;
    const target = idx + dir;
    if (target < 0 || target >= sec.releases.length) return;
    const reordered = [...sec.releases];
    [reordered[idx], reordered[target]] = [reordered[target], reordered[idx]];

    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, releases: reordered } : s))
    );

    const res = await fetch("/api/admin/music/releases", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionId,
        orderedIds: reordered.map((r) => r.id),
      }),
    });
    if (!res.ok) {
      onError("Failed to reorder releases.");
    } else {
      onSaved("Release order updated.");
    }
  };

  const createSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSection.title.trim()) return;
    setBusy("new-section");
    try {
      const res = await fetch("/api/admin/music/sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newSection.title,
          subtitle: newSection.subtitle,
          visible: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create section.");

      setSections((prev) => [
        ...prev,
        {
          id: data.id,
          title: newSection.title.trim(),
          subtitle: newSection.subtitle.trim() || undefined,
          visible: true,
          sortOrder: prev.length,
          releases: [],
        },
      ]);
      setNewSection({ title: "", subtitle: "" });
      onSaved("Music section created.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to create section.");
    } finally {
      setBusy(null);
    }
  };

  const saveSectionMeta = async (sec: MusicSection) => {
    setBusy(`sec-${sec.id}`);
    try {
      const res = await fetch("/api/admin/music/sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: sec.id,
          title: sec.title,
          subtitle: sec.subtitle ?? "",
          visible: sec.visible,
        }),
      });
      if (!res.ok) throw new Error("Failed to update section.");
      setEditingSectionId(null);
      onSaved("Music section updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update section.");
    } finally {
      setBusy(null);
    }
  };

  const toggleSectionVisibility = async (sec: MusicSection) => {
    const updated = { ...sec, visible: !sec.visible };
    setSections((prev) => prev.map((s) => (s.id === sec.id ? updated : s)));
    await saveSectionMeta(updated);
  };

  const moveSection = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const reordered = [...sections];
    [reordered[idx], reordered[target]] = [reordered[target], reordered[idx]];
    setSections(reordered);

    const res = await fetch("/api/admin/music/sections", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
    });
    if (!res.ok) onError("Failed to reorder sections.");
    else onSaved("Section order updated.");
  };

  const deleteSection = async (sec: MusicSection) => {
    const warning =
      sec.releases.length > 0
        ? `Delete section "${sec.title}" AND its ${sec.releases.length} release(s)?`
        : `Delete empty section "${sec.title}"?`;
    if (!window.confirm(warning)) return;

    const res = await fetch(
      `/api/admin/music/sections?id=${encodeURIComponent(sec.id)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      onError("Failed to delete section.");
      return;
    }
    setSections((prev) => prev.filter((s) => s.id !== sec.id));
    onSaved("Section deleted.");
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-border-color pb-4">
        <h2 className="text-xl font-bold text-text-primary">Music Sections &amp; Releases</h2>
        <p className="text-text-secondary text-sm mt-1">
          Organize your discography into custom sections (Albums, Singles, Live Recordings, ICCA Sets) and add releases with Spotify or YouTube auto-import.
        </p>
      </div>

      {/* Add new section */}
      <form
        onSubmit={createSection}
        className="bg-surface border border-border-color rounded-lg p-5 space-y-3"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Add Music Section
        </p>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={newSection.title}
            onChange={(e) => setNewSection((s) => ({ ...s, title: e.target.value }))}
            placeholder="Section title (e.g. Live Recordings, ICCA Sets)"
            className={`${inputClass} md:col-span-4`}
          />
          <input
            type="text"
            value={newSection.subtitle}
            onChange={(e) => setNewSection((s) => ({ ...s, subtitle: e.target.value }))}
            placeholder="Optional short subtitle"
            className={`${inputClass} md:col-span-6`}
          />
          <button
            type="submit"
            disabled={busy === "new-section"}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            <Plus size={14} />
            Add Section
          </button>
        </div>
      </form>

      {/* Sections list */}
      <div className="space-y-6">
        {sections.map((sec, sIdx) => (
          <div
            key={sec.id}
            className="bg-surface border border-border-color rounded-lg overflow-hidden"
          >
            {/* Section header */}
            <div className="p-5 border-b border-border-color bg-surface-elevated/40 flex flex-wrap items-center justify-between gap-4">
              {editingSectionId === sec.id ? (
                <div className="flex-1 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s) =>
                          s.id === sec.id ? { ...s, title: e.target.value } : s
                        )
                      )
                    }
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={sec.subtitle ?? ""}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s) =>
                          s.id === sec.id ? { ...s, subtitle: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Subtitle"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => void saveSectionMeta(sec)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded bg-accent text-white text-xs font-medium shrink-0 cursor-pointer"
                  >
                    <Save size={13} /> Save
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-bold text-text-primary">{sec.title}</h3>
                    <span className="text-[11px] font-mono text-text-secondary bg-background px-2 py-0.5 rounded border border-border-color">
                      {sec.releases.length}{" "}
                      {sec.releases.length === 1 ? "release" : "releases"}
                    </span>
                    {!sec.visible && (
                      <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                        Hidden
                      </span>
                    )}
                  </div>
                  {sec.subtitle && (
                    <p className="text-xs text-text-secondary mt-1">{sec.subtitle}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openNewRelease(sec.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
                >
                  <Plus size={13} />
                  Add Release
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingSectionId(editingSectionId === sec.id ? null : sec.id)
                  }
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary cursor-pointer"
                  title="Rename section"
                >
                  <Edit3 size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleSectionVisibility(sec)}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary cursor-pointer"
                  title={sec.visible ? "Hide section" : "Show section"}
                >
                  {sec.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                <button
                  type="button"
                  onClick={() => void moveSection(sIdx, -1)}
                  disabled={sIdx === 0}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => void moveSection(sIdx, 1)}
                  disabled={sIdx === sections.length - 1}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteSection(sec)}
                  className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer"
                  title="Delete section"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Releases inside section */}
            <div className="divide-y divide-border-color">
              {sec.releases.length === 0 ? (
                <div className="p-6 text-center text-xs text-text-secondary">
                  No releases in this section yet. Click &ldquo;Add Release&rdquo; above.
                </div>
              ) : (
                sec.releases.map((rel, rIdx) => (
                  <div
                    key={rel.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-elevated/30 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rel.coverImageUrl}
                        alt={rel.title}
                        className="w-14 h-14 rounded object-cover border border-border-color shrink-0 bg-background"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {rel.title}
                          </p>
                          {rel.year && (
                            <span className="text-xs font-mono text-accent">{rel.year}</span>
                          )}
                        </div>
                        <p className="text-xs text-text-secondary truncate max-w-md mt-0.5">
                          {rel.tracks.length}{" "}
                          {rel.tracks.length === 1 ? "track" : "tracks"} ·{" "}
                          {rel.description || "No description"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditRelease(rel, sec.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-color hover:border-accent text-xs text-text-primary cursor-pointer"
                      >
                        <Edit3 size={12} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void moveRelease(sec.id, rIdx, -1)}
                        disabled={rIdx === 0}
                        className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void moveRelease(sec.id, rIdx, 1)}
                        disabled={rIdx === sec.releases.length - 1}
                        className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteRelease(sec.id, rel.id)}
                        className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Release Modal */}
      {editingRelease && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface border border-border-color rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-color pb-3">
              <h3 className="text-lg font-bold text-text-primary">
                {editingRelease.id ? "Edit Release" : "Add Release"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingRelease(null)}
                className="text-text-secondary hover:text-text-primary p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Spotify / YouTube Auto-Import bar */}
            <div className="p-4 rounded border border-accent/40 bg-accent/5 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-accent flex items-center gap-1.5">
                <Sparkles size={13} />
                Auto-Import from Spotify or YouTube URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  placeholder="https://open.spotify.com/album/... or https://youtube.com/watch?v=..."
                  className={`${inputClass} text-xs font-mono`}
                />
                <button
                  type="button"
                  onClick={() => void handleImportUrl()}
                  disabled={importing || !importUrl.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {importing ? <Loader2 size={13} className="animate-spin" /> : "Import"}
                </button>
              </div>
              {importNote && (
                <p className="text-xs text-text-secondary">{importNote}</p>
              )}
            </div>

            <form onSubmit={saveRelease} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploadField
                  label="Cover Art"
                  folder="albums"
                  value={editingRelease.coverImageUrl}
                  onChange={(url) =>
                    setEditingRelease((r) => (r ? { ...r, coverImageUrl: url } : r))
                  }
                  aspectClass="aspect-square"
                />

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                      Section
                    </label>
                    <select
                      value={editingRelease.sectionId}
                      onChange={(e) =>
                        setEditingRelease((r) =>
                          r ? { ...r, sectionId: e.target.value } : r
                        )
                      }
                      className={inputClass}
                    >
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={editingRelease.title}
                      onChange={(e) =>
                        setEditingRelease((r) => (r ? { ...r, title: e.target.value } : r))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                      Release Year
                    </label>
                    <input
                      type="number"
                      min={1987}
                      max={2100}
                      value={editingRelease.year}
                      onChange={(e) =>
                        setEditingRelease((r) => (r ? { ...r, year: e.target.value } : r))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={editingRelease.description}
                      onChange={(e) =>
                        setEditingRelease((r) =>
                          r ? { ...r, description: e.target.value } : r
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                  Tracklist (one track per line)
                </label>
                <textarea
                  rows={5}
                  value={editingRelease.tracksText}
                  onChange={(e) =>
                    setEditingRelease((r) => (r ? { ...r, tracksText: e.target.value } : r))
                  }
                  placeholder={"Track 1\nTrack 2\nTrack 3"}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Spotify URL
                  </label>
                  <input
                    type="url"
                    value={editingRelease.spotifyUrl}
                    onChange={(e) =>
                      setEditingRelease((r) =>
                        r ? { ...r, spotifyUrl: e.target.value } : r
                      )
                    }
                    placeholder="https://open.spotify.com/album/..."
                    className={`${inputClass} text-xs font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Apple Music URL
                  </label>
                  <input
                    type="url"
                    value={editingRelease.appleMusicUrl}
                    onChange={(e) =>
                      setEditingRelease((r) =>
                        r ? { ...r, appleMusicUrl: e.target.value } : r
                      )
                    }
                    placeholder="https://music.apple.com/..."
                    className={`${inputClass} text-xs font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    YouTube URL
                  </label>
                  <input
                    type="url"
                    value={editingRelease.youtubeUrl}
                    onChange={(e) =>
                      setEditingRelease((r) =>
                        r ? { ...r, youtubeUrl: e.target.value } : r
                      )
                    }
                    placeholder="https://youtube.com/..."
                    className={`${inputClass} text-xs font-mono`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-color">
                <button
                  type="button"
                  onClick={() => setEditingRelease(null)}
                  className="px-4 py-2 rounded border border-border-color text-text-secondary text-sm hover:text-text-primary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy === "save-release"}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer disabled:opacity-50"
                >
                  {busy === "save-release" ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  Save Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
