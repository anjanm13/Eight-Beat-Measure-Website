"use client";

import { useMemo, useState } from "react";
import { ChevronUp, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlumniEntry, AlumniFootnote } from "@/types";

interface AlumniTableProps {
  alumni: AlumniEntry[];
  footnotes: AlumniFootnote[];
}

type SortKey = "name" | "voicePart" | "years";

const PART_FILTERS = ["All", "Tenor I", "Tenor II", "Baritone", "Bass"] as const;

function ColHeader({
  label,
  col,
  sortKey,
  sortDir,
  onToggle,
}: {
  label: string;
  col: SortKey;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  onToggle: (key: SortKey) => void;
}) {
  return (
    <th
      scope="col"
      className="px-4 py-3 text-left font-mono text-[11px] uppercase tracking-[0.18em] text-text-secondary cursor-pointer select-none whitespace-nowrap hover:text-text-primary transition-colors"
      onClick={() => onToggle(col)}
    >
      <span className="inline-flex items-center gap-1.5">
        {label}
        <span className="flex flex-col">
          <ChevronUp
            size={10}
            className={
              sortKey === col && sortDir === "asc"
                ? "text-accent"
                : "text-text-secondary/30"
            }
          />
          <ChevronDown
            size={10}
            className={
              sortKey === col && sortDir === "desc"
                ? "text-accent"
                : "text-text-secondary/30"
            }
          />
        </span>
      </span>
    </th>
  );
}

export function AlumniTable({ alumni, footnotes }: AlumniTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [query, setQuery] = useState("");
  const [partFilter, setPartFilter] = useState<string>("All");

  const footnoteMap = useMemo(() => {
    const map: Record<number, string> = {};
    for (const f of footnotes) {
      map[f.marker] = f.label;
    }
    return map;
  }, [footnotes]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = alumni.filter((entry) => {
      if (partFilter !== "All") {
        const vp = entry.voicePart.toLowerCase();
        if (partFilter === "Tenor I") {
          if (!vp.includes("tenor i") || (vp.includes("tenor ii") && !vp.includes("tenor i /"))) {
            return false;
          }
        } else if (!vp.includes(partFilter.toLowerCase())) {
          return false;
        }
      }
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.voicePart.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [alumni, query, partFilter, sortKey, sortDir]);

  const toggle = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <div className="space-y-5">
      {/* Search & voice-part filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search alumni by name..."
            aria-label="Search alumni by name"
            className="w-full bg-surface border border-border-color rounded-md pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PART_FILTERS.map((part) => (
            <button
              key={part}
              type="button"
              onClick={() => setPartFilter(part)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs transition-colors cursor-pointer",
                partFilter === part
                  ? "bg-text-primary text-background font-medium"
                  : "border border-border-color text-text-secondary hover:text-text-primary hover:border-border-strong"
              )}
            >
              {part}
            </button>
          ))}
        </div>
      </div>

      <p className="font-mono text-[11px] text-text-secondary tabular-nums">
        Showing {filteredAndSorted.length} of {alumni.length} alumni · click column headers to sort
      </p>

      <div className="overflow-x-auto rounded-md border border-border-color">
        <table className="w-full text-sm">
          <thead className="bg-surface border-b border-border-color">
            <tr>
              <ColHeader
                label="Name"
                col="name"
                sortKey={sortKey}
                sortDir={sortDir}
                onToggle={toggle}
              />
              <ColHeader
                label="Voice Part"
                col="voicePart"
                sortKey={sortKey}
                sortDir={sortDir}
                onToggle={toggle}
              />
              <ColHeader
                label="Years"
                col="years"
                sortKey={sortKey}
                sortDir={sortDir}
                onToggle={toggle}
              />
            </tr>
          </thead>
          <tbody className="divide-y divide-border-color">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-10 text-center text-text-secondary text-sm"
                >
                  No alumni match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((entry) => (
                <tr
                  key={entry.id}
                  className="hover:bg-surface/70 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-text-primary whitespace-nowrap">
                    {entry.name}
                    {entry.footnotes?.map((n) => (
                      <sup
                        key={n}
                        title={footnoteMap[n]}
                        className="ml-1 text-accent font-mono text-[10px] cursor-help"
                      >
                        [{n}]
                        <span className="sr-only"> {footnoteMap[n]}</span>
                      </sup>
                    ))}
                  </td>
                  <td className="px-4 py-3 text-text-secondary whitespace-nowrap">
                    {entry.voicePart}
                  </td>
                  <td className="px-4 py-3 text-text-secondary font-mono text-xs tabular-nums whitespace-nowrap">
                    {entry.years} {entry.years === 1 ? "yr" : "yrs"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {footnotes.length > 0 && (
        <dl className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-text-secondary">
          {footnotes.map((fn) => (
            <div key={fn.marker} className="flex items-baseline gap-1.5">
              <dt className="text-accent font-mono text-[11px] shrink-0">
                [{fn.marker}]
              </dt>
              <dd>{fn.label}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
