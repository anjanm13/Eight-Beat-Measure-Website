"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, Save, Edit3, Search, Loader2, Award, X } from "lucide-react";
import type { AlumniEntry, AlumniFootnote, SiteSettings } from "@/types";
import { ImageUploadField } from "./ImageUploadField";

interface AlumniTabProps {
  settings: SiteSettings;
  alumni: AlumniEntry[];
  footnotes: AlumniFootnote[];
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const inputClass =
  "w-full bg-background border border-border-color rounded px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent";

export function AlumniTab({
  settings: initialSettings,
  alumni: initialAlumni,
  footnotes: initialFootnotes,
  onSaved,
  onError,
}: AlumniTabProps) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [alumni, setAlumni] = useState<AlumniEntry[]>(initialAlumni);
  const [footnotes, setFootnotes] = useState<AlumniFootnote[]>(initialFootnotes);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<AlumniEntry | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = [...alumni].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.voicePart.toLowerCase().includes(q)
    );
  }, [alumni, search]);

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("banner");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alumniBannerEnabled: settings.alumniBannerEnabled,
          alumniBannerSemester: settings.alumniBannerSemester,
          alumniBannerTitle: settings.alumniBannerTitle,
          alumniBannerBody: settings.alumniBannerBody,
          alumniBannerImageUrl: settings.alumniBannerImageUrl,
        }),
      });
      if (!res.ok) throw new Error("Failed to save alumni banner.");
      onSaved("Alumni appreciation banner updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(null);
    }
  };

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy("save-alumni");
    try {
      const isEdit = Boolean(editing.id);
      const res = await fetch("/api/admin/alumni", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id || undefined,
          name: editing.name,
          voicePart: editing.voicePart,
          years: Number(editing.years) || 1,
          footnotes: editing.footnotes ?? [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save alumni.");

      const saved: AlumniEntry = {
        ...editing,
        id: isEdit ? editing.id : data.id,
      };
      setAlumni((prev) =>
        isEdit ? prev.map((a) => (a.id === saved.id ? saved : a)) : [...prev, saved]
      );
      setEditing(null);
      onSaved(isEdit ? "Alumni entry updated." : "Alumni entry added.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save alumni.");
    } finally {
      setBusy(null);
    }
  };

  const deleteEntry = async (entry: AlumniEntry) => {
    if (!window.confirm(`Delete ${entry.name} from the Alumni table?`)) return;
    const res = await fetch(`/api/admin/alumni?id=${encodeURIComponent(entry.id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onError("Failed to delete alumni entry.");
      return;
    }
    setAlumni((prev) => prev.filter((a) => a.id !== entry.id));
    onSaved(`${entry.name} removed.`);
  };

  const saveFootnotes = async () => {
    setBusy("footnotes");
    try {
      const res = await fetch("/api/admin/alumni/footnotes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ footnotes }),
      });
      if (!res.ok) throw new Error("Failed to save footnotes.");
      onSaved("Alumni footnotes legend updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save footnotes.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Alumni Appreciation Banner */}
      <form
        onSubmit={saveBanner}
        className="bg-surface border border-border-color rounded-lg p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-color pb-3">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-accent" />
            <div>
              <h2 className="text-lg font-bold text-text-primary">
                Alumni Appreciation Banner
              </h2>
              <p className="text-xs text-text-secondary">
                Optional semester/yearly spotlight banner displayed above the Alumni roster.
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy === "banner"}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            {busy === "banner" ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Save size={13} />
            )}
            Save Banner
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={settings.alumniBannerEnabled}
            onChange={(e) =>
              setSettings((s) => ({ ...s, alumniBannerEnabled: e.target.checked }))
            }
            className="accent-accent"
          />
          Display Alumni Appreciation Banner on /alumni
        </label>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                  Semester / Year Badge
                </label>
                <input
                  type="text"
                  value={settings.alumniBannerSemester}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, alumniBannerSemester: e.target.value }))
                  }
                  placeholder="Fall 2026"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={settings.alumniBannerTitle}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, alumniBannerTitle: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                Appreciation Message
              </label>
              <textarea
                rows={4}
                value={settings.alumniBannerBody}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, alumniBannerBody: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <ImageUploadField
            label="Optional Spotlight Photo"
            folder="alumni"
            value={settings.alumniBannerImageUrl}
            onChange={(url) =>
              setSettings((s) => ({ ...s, alumniBannerImageUrl: url }))
            }
            aspectClass="aspect-[16/10]"
            helpText="Leave blank for a text-only editorial banner."
          />
        </div>
      </form>

      {/* Alumni Roster Table */}
      <section className="bg-surface border border-border-color rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text-primary">
              Alumni Roster ({alumni.length})
            </h2>
            <p className="text-xs text-text-secondary">
              Format names as &ldquo;Last, First&rdquo; for clean alphabetical sorting.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alumni..."
                className={`${inputClass} pl-8 w-52`}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  id: "",
                  name: "",
                  voicePart: "Baritone",
                  years: 4,
                  footnotes: [],
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium shrink-0 cursor-pointer"
            >
              <Plus size={14} /> Add Alumni
            </button>
          </div>
        </div>

        <div className="max-h-[460px] overflow-y-auto border border-border-color rounded">
          <table className="w-full text-sm">
            <thead className="bg-surface-elevated border-b border-border-color sticky top-0">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs uppercase tracking-wider text-text-secondary">
                  Name
                </th>
                <th className="px-4 py-2.5 text-left text-xs uppercase tracking-wider text-text-secondary">
                  Voice Part
                </th>
                <th className="px-4 py-2.5 text-left text-xs uppercase tracking-wider text-text-secondary">
                  Years
                </th>
                <th className="px-4 py-2.5 text-right text-xs uppercase tracking-wider text-text-secondary">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-color">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-surface-elevated/40">
                  <td className="px-4 py-2.5 text-text-primary font-medium">
                    {entry.name}
                    {entry.footnotes?.map((n) => (
                      <sup key={n} className="ml-0.5 text-accent text-[10px]">
                        [{n}]
                      </sup>
                    ))}
                  </td>
                  <td className="px-4 py-2.5 text-text-secondary">{entry.voicePart}</td>
                  <td className="px-4 py-2.5 text-text-secondary font-mono text-xs">
                    {entry.years}
                  </td>
                  <td className="px-4 py-2.5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditing(entry)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border-color hover:border-accent text-xs text-text-primary cursor-pointer"
                    >
                      <Edit3 size={11} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteEntry(entry)}
                      className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 size={11} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Footnotes Legend */}
      <section className="bg-surface border border-border-color rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-border-color pb-3">
          <div>
            <h3 className="text-base font-bold text-text-primary">Footnotes Legend</h3>
            <p className="text-xs text-text-secondary">
              Superscript leadership markers shown beside alumni names.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void saveFootnotes()}
            disabled={busy === "footnotes"}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-accent hover:bg-accent-hover text-white text-xs font-medium cursor-pointer"
          >
            <Save size={13} /> Save Legend
          </button>
        </div>

        <div className="space-y-2">
          {footnotes.map((fn, idx) => (
            <div key={fn.marker} className="flex items-center gap-2">
              <span className="w-10 text-center font-mono text-xs text-accent">
                [{fn.marker}]
              </span>
              <input
                type="text"
                value={fn.label}
                onChange={(e) => {
                  const next = [...footnotes];
                  next[idx] = { ...fn, label: e.target.value };
                  setFootnotes(next);
                }}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Add/Edit Alumni Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-surface border border-border-color rounded-lg w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-color pb-3">
              <h3 className="text-lg font-bold text-text-primary">
                {editing.id ? "Edit Alumni" : "Add Alumni"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-text-secondary hover:text-text-primary p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveEntry} className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                  Name (Last, First)
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing((a) => (a ? { ...a, name: e.target.value } : a))
                  }
                  placeholder="Smith, Alex"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Voice Part
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.voicePart}
                    onChange={(e) =>
                      setEditing((a) => (a ? { ...a, voicePart: e.target.value } : a))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Years
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={editing.years}
                    onChange={(e) =>
                      setEditing((a) =>
                        a ? { ...a, years: Number(e.target.value) || 1 } : a
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1.5">
                  Footnotes
                </label>
                <div className="space-y-1.5">
                  {footnotes.map((fn) => (
                    <label
                      key={fn.marker}
                      className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(editing.footnotes?.includes(fn.marker))}
                        onChange={(e) => {
                          setEditing((a) => {
                            if (!a) return a;
                            const cur = a.footnotes ?? [];
                            const next = e.target.checked
                              ? [...cur, fn.marker].sort((x, y) => x - y)
                              : cur.filter((n) => n !== fn.marker);
                            return { ...a, footnotes: next };
                          });
                        }}
                        className="accent-accent"
                      />
                      <span className="text-accent font-mono">[{fn.marker}]</span> {fn.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-border-color">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded border border-border-color text-text-secondary text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy === "save-alumni"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer"
                >
                  <Save size={14} /> Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
