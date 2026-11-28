"use client";

import { useState } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  GraduationCap,
  Save,
  X,
  Loader2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type { AlumniFootnote, Member } from "@/types";
import { ImageUploadField } from "./ImageUploadField";

interface MembersTabProps {
  members: Member[];
  footnotes: AlumniFootnote[];
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const VOICE_PARTS = ["Tenor I", "Tenor II", "Baritone", "Bass"] as const;
const STATUS_PRESETS = [
  "Active",
  "On Co-op",
  "Study Abroad",
  "Graduating Senior",
  "On Leave",
];

const inputClass =
  "w-full bg-background border border-border-color rounded px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent";

function toLastFirst(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const last = parts.pop();
  return `${last}, ${parts.join(" ")}`;
}

export function MembersTab({
  members: initialMembers,
  footnotes,
  onSaved,
  onError,
}: MembersTabProps) {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [editing, setEditing] = useState<Member | null>(null);
  const [graduating, setGraduating] = useState<{
    member: Member;
    alumniName: string;
    voicePart: string;
    years: number;
    footnotes: number[];
  } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const openNew = () => {
    setEditing({
      id: "",
      name: "",
      voicePart: "Tenor I",
      role: "",
      status: "Active",
      imageUrl: "/group-photo.png",
      imagePosition: "50% 25%",
    });
  };

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy("save-member");
    try {
      const isEdit = Boolean(editing.id);
      const res = await fetch("/api/admin/members", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id || undefined,
          name: editing.name,
          voicePart: editing.voicePart,
          role: editing.role || null,
          status: editing.status || "Active",
          imageUrl: editing.imageUrl || "/group-photo.png",
          imagePosition: editing.imagePosition || "50% 25%",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save member.");

      const saved: Member = {
        ...editing,
        id: isEdit ? editing.id : data.id,
        role: editing.role || undefined,
      };
      setMembers((prev) =>
        isEdit ? prev.map((m) => (m.id === saved.id ? saved : m)) : [...prev, saved]
      );
      setEditing(null);
      onSaved(isEdit ? "Member updated." : "Member added.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save member.");
    } finally {
      setBusy(null);
    }
  };

  const deleteMember = async (member: Member) => {
    if (!window.confirm(`Remove ${member.name} from the roster?`)) return;
    const res = await fetch(`/api/admin/members?id=${encodeURIComponent(member.id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onError("Failed to delete member.");
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== member.id));
    onSaved(`${member.name} removed.`);
  };

  const moveMember = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= members.length) return;
    const next = [...members];
    [next[idx], next[target]] = [next[target], next[idx]];
    setMembers(next);

    const res = await fetch("/api/admin/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((m) => m.id) }),
    });
    if (!res.ok) onError("Failed to reorder members.");
    else onSaved("Member order updated.");
  };

  const confirmGraduate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!graduating) return;
    setBusy("graduate");
    try {
      const res = await fetch("/api/admin/members/graduate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: graduating.member.id,
          alumniName: graduating.alumniName,
          voicePart: graduating.voicePart,
          years: graduating.years,
          footnotes: graduating.footnotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to graduate member.");
      setMembers((prev) => prev.filter((m) => m.id !== graduating.member.id));
      setGraduating(null);
      onSaved(`${graduating.member.name} moved to Alumni!`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to graduate member.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-color pb-4">
        <div>
          <h2 className="text-xl font-bold text-text-primary">
            Current Members ({members.length})
          </h2>
          <p className="text-text-secondary text-sm mt-1">
            Upload individual headshots, set e-board roles &amp; member statuses, or graduate seniors straight to Alumni.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer"
        >
          <Plus size={15} />
          Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {members.map((m, idx) => (
          <div
            key={m.id}
            className="bg-surface border border-border-color rounded-lg p-4 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.imageUrl}
                alt={m.name}
                className="w-16 h-20 rounded object-cover border border-border-color shrink-0 bg-background"
                style={{ objectPosition: m.imagePosition || "50% 25%" }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text-primary text-sm truncate">{m.name}</p>
                <p className="text-xs text-accent font-mono mt-0.5">{m.voicePart}</p>
                {m.role && (
                  <p className="text-xs text-text-secondary uppercase tracking-wider mt-1">
                    {m.role}
                  </p>
                )}
                {m.status && m.status !== "Active" && (
                  <span className="inline-block mt-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-accent/15 text-accent border border-accent/30">
                    {m.status}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-1.5 pt-3 border-t border-border-color">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(m)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-color hover:border-accent text-xs text-text-primary cursor-pointer"
                >
                  <Edit3 size={12} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGraduating({
                      member: m,
                      alumniName: toLastFirst(m.name),
                      voicePart: m.voicePart,
                      years: 4,
                      footnotes: [],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-color hover:border-accent text-xs text-text-secondary hover:text-accent cursor-pointer"
                  title="Move to Alumni table"
                >
                  <GraduationCap size={13} /> Graduate
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void moveMember(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => void moveMember(idx, 1)}
                  disabled={idx === members.length - 1}
                  className="p-1.5 rounded border border-border-color text-text-secondary hover:text-text-primary disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteMember(m)}
                  className="p-1.5 rounded border border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Member Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface border border-border-color rounded-lg w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-color pb-3">
              <h3 className="text-lg font-bold text-text-primary">
                {editing.id ? "Edit Member" : "Add Member"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-text-secondary hover:text-text-primary p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveMember} className="space-y-4">
              <ImageUploadField
                label="Member Photo"
                folder="members"
                value={editing.imageUrl}
                onChange={(url) => setEditing((m) => (m ? { ...m, imageUrl: url } : m))}
                position={editing.imagePosition || "50% 25%"}
                onPositionChange={(pos) =>
                  setEditing((m) => (m ? { ...m, imagePosition: pos } : m))
                }
                aspectClass="aspect-[3/4] max-w-[240px]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing((m) => (m ? { ...m, name: e.target.value } : m))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Voice Part
                  </label>
                  <select
                    value={editing.voicePart}
                    onChange={(e) =>
                      setEditing((m) => (m ? { ...m, voicePart: e.target.value } : m))
                    }
                    className={inputClass}
                  >
                    {VOICE_PARTS.map((vp) => (
                      <option key={vp} value={vp}>
                        {vp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    E-Board / Group Role (optional)
                  </label>
                  <input
                    type="text"
                    value={editing.role ?? ""}
                    onChange={(e) =>
                      setEditing((m) => (m ? { ...m, role: e.target.value } : m))
                    }
                    placeholder="e.g. President, Music Director"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Member Status Badge
                  </label>
                  <input
                    list="member-status-presets"
                    value={editing.status ?? "Active"}
                    onChange={(e) =>
                      setEditing((m) => (m ? { ...m, status: e.target.value } : m))
                    }
                    placeholder="Active"
                    className={inputClass}
                  />
                  <datalist id="member-status-presets">
                    {STATUS_PRESETS.map((st) => (
                      <option key={st} value={st} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-color">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded border border-border-color text-text-secondary text-sm hover:text-text-primary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy === "save-member"}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer disabled:opacity-50"
                >
                  {busy === "save-member" ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Graduate to Alumni Modal */}
      {graduating && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-surface border border-border-color rounded-lg w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-color pb-3">
              <div className="flex items-center gap-2">
                <GraduationCap size={18} className="text-accent" />
                <h3 className="text-lg font-bold text-text-primary">Graduate to Alumni</h3>
              </div>
              <button
                type="button"
                onClick={() => setGraduating(null)}
                className="text-text-secondary hover:text-text-primary p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-text-secondary">
              This removes <strong>{graduating.member.name}</strong> from Current Members and adds them to the Alumni roster.
            </p>
            <form onSubmit={confirmGraduate} className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                  Alumni Name (&ldquo;Last, First&rdquo;)
                </label>
                <input
                  type="text"
                  required
                  value={graduating.alumniName}
                  onChange={(e) =>
                    setGraduating((g) => (g ? { ...g, alumniName: e.target.value } : g))
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Voice Part(s)
                  </label>
                  <input
                    type="text"
                    required
                    value={graduating.voicePart}
                    onChange={(e) =>
                      setGraduating((g) => (g ? { ...g, voicePart: e.target.value } : g))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1">
                    Years in Group
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    required
                    value={graduating.years}
                    onChange={(e) =>
                      setGraduating((g) =>
                        g ? { ...g, years: Number(e.target.value) || 1 } : g
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary mb-1.5">
                  Past Leadership Footnotes
                </label>
                <div className="space-y-1.5">
                  {footnotes.map((fn) => (
                    <label
                      key={fn.marker}
                      className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={graduating.footnotes.includes(fn.marker)}
                        onChange={(e) => {
                          setGraduating((g) => {
                            if (!g) return g;
                            const next = e.target.checked
                              ? [...g.footnotes, fn.marker].sort((a, b) => a - b)
                              : g.footnotes.filter((n) => n !== fn.marker);
                            return { ...g, footnotes: next };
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
                  onClick={() => setGraduating(null)}
                  className="px-4 py-2 rounded border border-border-color text-text-secondary text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy === "graduate"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium cursor-pointer disabled:opacity-50"
                >
                  {busy === "graduate" && <Loader2 size={14} className="animate-spin" />}
                  Confirm Graduation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
