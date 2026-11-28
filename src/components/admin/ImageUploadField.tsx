"use client";

import { useRef, useState } from "react";
import { Upload, Crosshair, Loader2 } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  folder: "site" | "albums" | "members" | "alumni" | "misc";
  value: string;
  onChange: (url: string) => void;
  position?: string;
  onPositionChange?: (pos: string) => void;
  aspectClass?: string;
  helpText?: string;
}

function parsePosition(pos?: string): { x: number; y: number } {
  if (!pos) return { x: 50, y: 50 };
  const matches = pos.match(/(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/);
  if (matches) {
    return { x: Number(matches[1]), y: Number(matches[2]) };
  }
  return { x: 50, y: 50 };
}

export function ImageUploadField({
  label,
  folder,
  value,
  onChange,
  position,
  onPositionChange,
  aspectClass = "aspect-video",
  helpText,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const focal = parsePosition(position);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleFocalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onPositionChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    onPositionChange(`${clampedX}% ${clampedY}%`);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold">
          {label}
        </label>
        {onPositionChange && (
          <span className="text-[11px] text-text-secondary font-mono flex items-center gap-1">
            <Crosshair size={11} className="text-accent" />
            Click photo to set focal point ({focal.x}% {focal.y}%)
          </span>
        )}
      </div>

      {/* Preview box */}
      <div
        onClick={handleFocalClick}
        className={`relative w-full ${aspectClass} rounded border border-border-color bg-background overflow-hidden ${
          onPositionChange ? "cursor-crosshair" : ""
        }`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover"
            style={{ objectPosition: position || "50% 50%" }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-text-secondary text-xs">
            No image selected
          </div>
        )}

        {onPositionChange && value && (
          <div
            className="pointer-events-none absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full border-2 border-accent bg-black/50 shadow-md flex items-center justify-center"
            style={{ left: `${focal.x}%`, top: `${focal.y}%` }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-accent" />
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center gap-2 text-xs text-white">
            <Loader2 size={16} className="animate-spin text-accent" />
            Optimizing &amp; saving…
          </div>
        )}
      </div>

      {/* Upload button + manual URL */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-border-color bg-surface-elevated hover:border-accent text-text-primary text-xs font-medium transition-colors shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Upload size={13} />
          Upload Photo
        </button>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/photos/... or /api/uploads/..."
          className="flex-1 bg-background border border-border-color rounded px-3 py-2 text-xs text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent font-mono"
        />
      </div>

      {helpText && <p className="text-[11px] text-text-secondary">{helpText}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
