"use client";

import { useState } from "react";
import { Save, Loader2 } from "lucide-react";
import type { SiteSettings } from "@/types";
import { ImageUploadField } from "./ImageUploadField";

interface ImagesTabProps {
  settings: SiteSettings;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

export function ImagesTab({ settings: initial, onSaved, onError }: ImagesTabProps) {
  const [form, setForm] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroImageUrl: form.heroImageUrl,
          heroImagePosition: form.heroImagePosition,
          legacyImageUrl: form.legacyImageUrl,
          legacyImagePosition: form.legacyImagePosition,
          musicHeaderImageUrl: form.musicHeaderImageUrl,
          musicHeaderImagePosition: form.musicHeaderImagePosition,
          membersHeaderImageUrl: form.membersHeaderImageUrl,
          membersHeaderImagePosition: form.membersHeaderImagePosition,
          alumniHeaderImageUrl: form.alumniHeaderImageUrl,
          alumniHeaderImagePosition: form.alumniHeaderImagePosition,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save images.");
      onSaved("Site images and focal points updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save images.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-color pb-4">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Site Images &amp; Page Banners</h2>
          <p className="text-text-secondary text-sm mt-1">
            Upload new photos and click any preview to set the focal point so faces stay framed on mobile.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Save All Images
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border-color rounded-lg p-5">
          <ImageUploadField
            label="Homepage Hero Background"
            folder="site"
            value={form.heroImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, heroImageUrl: url }))}
            position={form.heroImagePosition}
            onPositionChange={(pos) => setForm((f) => ({ ...f, heroImagePosition: pos }))}
            aspectClass="aspect-[16/10]"
            helpText="Full-screen backdrop behind the Eight Beat Measure hero headline."
          />
        </div>

        <div className="bg-surface border border-border-color rounded-lg p-5">
          <ImageUploadField
            label="Homepage 'Our Story' Photo"
            folder="site"
            value={form.legacyImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, legacyImageUrl: url }))}
            position={form.legacyImagePosition}
            onPositionChange={(pos) => setForm((f) => ({ ...f, legacyImagePosition: pos }))}
            aspectClass="aspect-[4/3]"
            helpText="Editorial portrait beside the group history section (displays in 4:5 portrait frame)."
          />
        </div>

        <div className="bg-surface border border-border-color rounded-lg p-5">
          <ImageUploadField
            label="Music Page Header Banner"
            folder="site"
            value={form.musicHeaderImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, musicHeaderImageUrl: url }))}
            position={form.musicHeaderImagePosition}
            onPositionChange={(pos) =>
              setForm((f) => ({ ...f, musicHeaderImagePosition: pos }))
            }
            aspectClass="aspect-[16/9]"
          />
        </div>

        <div className="bg-surface border border-border-color rounded-lg p-5">
          <ImageUploadField
            label="Members Page Header Banner"
            folder="site"
            value={form.membersHeaderImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, membersHeaderImageUrl: url }))}
            position={form.membersHeaderImagePosition}
            onPositionChange={(pos) =>
              setForm((f) => ({ ...f, membersHeaderImagePosition: pos }))
            }
            aspectClass="aspect-[16/9]"
          />
        </div>

        <div className="bg-surface border border-border-color rounded-lg p-5 lg:col-span-2">
          <ImageUploadField
            label="Alumni Page Header Banner"
            folder="site"
            value={form.alumniHeaderImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, alumniHeaderImageUrl: url }))}
            position={form.alumniHeaderImagePosition}
            onPositionChange={(pos) =>
              setForm((f) => ({ ...f, alumniHeaderImagePosition: pos }))
            }
            aspectClass="aspect-[21/9]"
          />
        </div>
      </div>
    </form>
  );
}
