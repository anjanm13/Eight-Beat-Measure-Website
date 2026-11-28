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
} from "lucide-react";
import type { FeaturedVideo } from "@/types";

interface VideosTabProps {
  videos: FeaturedVideo[];
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const inputClass =
  "w-full bg-background border border-border-color rounded px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent";

export function VideosTab({
  videos: initialVideos,
  onSaved,
  onError,
}: VideosTabProps) {
  const [videos, setVideos] = useState<FeaturedVideo[]>(initialVideos);
  const [pasteUrl, setPasteUrl] = useState("");
  const [newVideo, setNewVideo] = useState({
    youtubeVideoId: "",
    title: "",
    subtitle: "",
  });
  const [importing, setImporting] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const importYoutube = async () => {
    if (!pasteUrl.trim()) return;
    setImporting(true);
    try {
      const res = await fetch("/api/admin/import-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: pasteUrl.trim(), saveCoverLocally: false }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not read YouTube link.");
      if (data.kind !== "youtube") {
        throw new Error("Please paste a YouTube video URL.");
      }
      setNewVideo((v) => ({
        ...v,
        youtubeVideoId: data.videoId || v.youtubeVideoId,
        title: data.title || v.title,
      }));
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to import YouTube URL.");
    } finally {
      setImporting(false);
    }
  };

  const addVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("add");
    try {
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newVideo),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add video.");

      setVideos((prev) => [
        ...prev,
        {
          id: data.id,
          youtubeVideoId: newVideo.youtubeVideoId.trim(),
          title: newVideo.title.trim(),
          subtitle: newVideo.subtitle.trim() || undefined,
          sortOrder: prev.length,
        },
      ]);
      setNewVideo({ youtubeVideoId: "", title: "", subtitle: "" });
      setPasteUrl("");
      onSaved("Featured video added.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to add video.");
    } finally {
      setBusy(null);
    }
  };

  const updateVideo = async (v: FeaturedVideo) => {
    setBusy(`save-${v.id}`);
    try {
      const res = await fetch("/api/admin/videos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update video.");
      onSaved("Video updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update video.");
    } finally {
      setBusy(null);
    }
  };

  const moveVideo = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= videos.length) return;
    const next = [...videos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setVideos(next);

    const res = await fetch("/api/admin/videos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((v) => v.id) }),
    });
    if (!res.ok) onError("Failed to reorder videos.");
    else onSaved("Video order updated.");
  };

  const deleteVideo = async (id: string) => {
    if (!window.confirm("Remove this featured video from the homepage?")) return;
    const res = await fetch(`/api/admin/videos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onError("Failed to delete video.");
      return;
    }
    setVideos((prev) => prev.filter((v) => v.id !== id));
    onSaved("Featured video removed.");
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-border-color pb-4">
        <h2 className="text-xl font-bold text-text-primary">Featured YouTube Videos</h2>
        <p className="text-text-secondary text-sm mt-1">
          Videos embedded in the &ldquo;Watch Us Perform&rdquo; section on the home page.
        </p>
      </div>

      {/* Add new video */}
      <div className="bg-surface border border-border-color rounded-lg p-5 space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-accent flex items-center gap-1.5">
            <Sparkles size={13} />
            Paste a YouTube Link to Auto-Fill
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={pasteUrl}
              onChange={(e) => setPasteUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              className={`${inputClass} font-mono text-xs`}
            />
            <button
              type="button"
              onClick={() => void importYoutube()}
              disabled={importing || !pasteUrl.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-accent/60 bg-accent/10 hover:bg-accent/20 text-accent text-xs font-medium shrink-0 cursor-pointer disabled:opacity-50"
            >
              {importing ? <Loader2 size={13} className="animate-spin" /> : "Fetch Info"}
            </button>
          </div>
        </div>

        <form onSubmit={addVideo} className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-border-color">
          <input
            type="text"
            required
            value={newVideo.youtubeVideoId}
            onChange={(e) =>
              setNewVideo((v) => ({ ...v, youtubeVideoId: e.target.value }))
            }
            placeholder="11-char Video ID"
            className={`${inputClass} md:col-span-3 font-mono text-xs`}
          />
          <input
            type="text"
            required
            value={newVideo.title}
            onChange={(e) => setNewVideo((v) => ({ ...v, title: e.target.value }))}
            placeholder="Video title"
            className={`${inputClass} md:col-span-4`}
          />
          <input
            type="text"
            value={newVideo.subtitle}
            onChange={(e) => setNewVideo((v) => ({ ...v, subtitle: e.target.value }))}
            placeholder="Subtitle (optional)"
            className={`${inputClass} md:col-span-3`}
          />
          <button
            type="submit"
            disabled={busy === "add"}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            <Plus size={14} />
            Add Video
          </button>
        </form>
      </div>

      {/* Existing videos */}
      <div className="space-y-4">
        {videos.map((v, idx) => (
          <div
            key={v.id}
            className="bg-surface border border-border-color rounded-lg p-4 flex flex-col md:flex-row gap-4 items-start md:items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${v.youtubeVideoId}/mqdefault.jpg`}
              alt={v.title}
              className="w-full md:w-44 aspect-video rounded object-cover border border-border-color shrink-0 bg-background"
            />
            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={v.youtubeVideoId}
                onChange={(e) => {
                  const next = [...videos];
                  next[idx] = { ...v, youtubeVideoId: e.target.value };
                  setVideos(next);
                }}
                placeholder="Video ID"
                className={`${inputClass} font-mono text-xs`}
              />
              <input
                type="text"
                value={v.title}
                onChange={(e) => {
                  const next = [...videos];
                  next[idx] = { ...v, title: e.target.value };
                  setVideos(next);
                }}
                placeholder="Title"
                className={inputClass}
              />
              <input
                type="text"
                value={v.subtitle ?? ""}
                onChange={(e) => {
                  const next = [...videos];
                  next[idx] = { ...v, subtitle: e.target.value };
                  setVideos(next);
                }}
                placeholder="Subtitle"
                className={inputClass}
              />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void updateVideo(v)}
                disabled={busy === `save-${v.id}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
              >
                <Save size={12} /> Save
              </button>
              <button
                type="button"
                onClick={() => void moveVideo(idx, -1)}
                disabled={idx === 0}
                className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                onClick={() => void moveVideo(idx, 1)}
                disabled={idx === videos.length - 1}
                className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                onClick={() => void deleteVideo(v.id)}
                className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
