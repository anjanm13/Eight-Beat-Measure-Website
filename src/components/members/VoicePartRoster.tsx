import Image from "next/image";
import { SoundWave } from "@/components/ui/SoundWave";
import { FadeIn } from "@/components/ui/FadeIn";
import type { Member } from "@/types";

interface VoicePartRosterProps {
  members: Member[];
}

// TTBB — the four voice parts of a men's a cappella group, high-to-low
const VOICE_PARTS = ["Tenor I", "Tenor II", "Baritone", "Bass"] as const;

// Short-hand tag shown in the corner of each card
const VOICE_TAG: Record<string, string> = {
  "Tenor I": "T1",
  "Tenor II": "T2",
  Baritone: "BAR",
  Bass: "BAS",
};

// Rough pitch labels — a nice bit of music-nerd flavor
const VOICE_RANGE: Record<string, string> = {
  "Tenor I": "C4 – C5",
  "Tenor II": "A3 – A4",
  Baritone: "G3 – F4",
  Bass: "E2 – E4",
};

function MemberTile({ member, index }: { member: Member; index: number }) {
  return (
    <div className="group relative overflow-hidden bg-surface rounded-sm">
      <div
        className="relative aspect-[3/4] overflow-hidden"
        style={{ animation: `memberReveal 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${index * 60}ms both` }}
      >
        <Image
          src={member.imageUrl}
          alt={member.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

        {/* Corner catalog number */}
        <div className="absolute top-2 left-2 text-[10px] font-mono text-white/60 tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </div>
        {/* Voice-part tag */}
        <div className="absolute top-2 right-2 text-[10px] font-mono text-accent border border-accent/60 px-1.5 py-0.5 rounded-sm">
          {VOICE_TAG[member.voicePart] ?? member.voicePart}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4">
        <p className="text-text-primary font-semibold text-sm leading-tight">{member.name}</p>
        {member.role && (
          <p className="text-text-secondary text-[11px] mt-1 uppercase tracking-widest">
            {member.role}
          </p>
        )}
      </div>
    </div>
  );
}

export function VoicePartRoster({ members }: VoicePartRosterProps) {
  let globalIndex = 0;

  return (
    <div className="space-y-16">
      {VOICE_PARTS.map((part) => {
        const partMembers = members.filter((m) => m.voicePart === part);
        if (partMembers.length === 0) return null;

        return (
          <FadeIn key={part}>
            <div>
              {/* Section header — music-score aesthetic */}
              <div className="flex items-baseline gap-4 mb-6 pb-3 border-b border-border-color">
                <div className="flex items-center gap-3">
                  <SoundWave bars={3} height={14} color="var(--accent)" />
                  <h2
                    className="text-2xl sm:text-3xl font-black text-text-primary"
                    style={{ letterSpacing: "-0.02em" }}
                  >
                    {part}
                  </h2>
                </div>
                <p className="text-text-secondary text-[11px] font-mono uppercase tracking-widest tabular-nums">
                  {VOICE_RANGE[part]} · {partMembers.length} {partMembers.length === 1 ? "voice" : "voices"}
                </p>
              </div>

              {/* Member grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {partMembers.map((member) => {
                  const tile = <MemberTile key={member.id} member={member} index={globalIndex} />;
                  globalIndex += 1;
                  return tile;
                })}
              </div>
            </div>
          </FadeIn>
        );
      })}
    </div>
  );
}
