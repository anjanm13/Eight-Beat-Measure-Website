"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { FOOTNOTES } from "@/data/alumni";
import { cn } from "@/lib/utils";
import type { AlumniEntry } from "@/types";

interface AlumniTableProps {
  alumni: AlumniEntry[];
}

type SortKey = "name" | "voicePart" | "years";

export function AlumniTable({ alumni }: AlumniTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sorted = [...alumni].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (av < bv) return sortDir === "asc" ? -1 : 1;
    if (av > bv) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const toggle = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const ColHeader = ({ label, col }: { label: string; col: SortKey }) => (
    <th
      scope="col"
      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary cursor-pointer select-none whitespace-nowrap hover:text-text-primary transition-colors"
      onClick={() => toggle(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        <span className="flex flex-col">
          <ChevronUp size={10} className={sortKey === col && sortDir === "asc" ? "text-accent" : "text-border-color"} />
          <ChevronDown size={10} className={sortKey === col && sortDir === "desc" ? "text-accent" : "text-border-color"} />
        </span>
      </span>
    </th>
  );

  return (
    <div>
      <div className="overflow-x-auto rounded border border-border-color">
        <table className="w-full text-sm">
          <thead className="bg-surface-elevated border-b border-border-color">
            <tr>
              <ColHeader label="Name" col="name" />
              <ColHeader label="Voice Part" col="voicePart" />
              <ColHeader label="Years" col="years" />
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Note
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((entry, i) => (
              <tr
                key={entry.id}
                className={cn(
                  "border-b border-border-color transition-colors",
                  i % 2 === 0 ? "bg-background" : "bg-surface",
                  "hover:bg-surface-elevated"
                )}
              >
                <td className="px-4 py-3 font-medium text-text-primary whitespace-nowrap">
                  {entry.name}
                </td>
                <td className="px-4 py-3 text-text-secondary whitespace-nowrap">
                  {entry.voicePart}
                </td>
                <td className="px-4 py-3 text-text-secondary whitespace-nowrap">
                  {entry.years} {entry.years === 1 ? "yr" : "yrs"}
                </td>
                <td className="px-4 py-3">
                  {entry.footnotes?.length || entry.highlight ? (
                    <span className="flex items-center gap-2">
                      {entry.footnotes?.map((n) => (
                        <sup
                          key={n}
                          title={FOOTNOTES[n]}
                          className="text-accent font-semibold text-[0.7rem] leading-none cursor-help"
                        >
                          [{n}]
                          <span className="sr-only"> {FOOTNOTES[n]}</span>
                        </sup>
                      ))}
                      {entry.highlight && <Badge>{entry.highlight}</Badge>}
                    </span>
                  ) : (
                    <span className="text-border-color text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-text-secondary">
        {Object.entries(FOOTNOTES).map(([n, label]) => (
          <div key={n} className="flex items-start gap-1.5">
            <dt className="text-accent font-semibold shrink-0">[{n}]</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
