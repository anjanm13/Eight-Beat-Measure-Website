import Image from "next/image";
import { FadeIn } from "@/components/ui/FadeIn";
import type { Member } from "@/types";

interface VoicePartRosterProps {
  members: Member[];
}

const VOICE_PARTS = ["Tenor I", "Tenor II", "Baritone", "Bass"] as const;

const VOICE_RANGE: Record<string, string> = {
  "Tenor I": "C4 – C5",
  "Tenor II": "A3 – A4",
  Baritone: "G3 – F4",
  Bass: "E2 – E4",
};

function MemberTile({ member }: { member: Member }) {
  const showStatusBadge = Boolean(
    member.status && member.status.trim().toLowerCase() !== "active"
  );

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-surface border border-border-color">
        <Image
          src={member.imageUrl}
          alt={member.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          style={{ objectPosition: member.imagePosition || "50% 25%" }}
        />

        {showStatusBadge && (
          <span className="absolute top-2.5 left-2.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-background/85 backdrop-blur-xs text-accent border border-accent/40">
            {member.status}
          </span>
        )}
      </div>

      <div className="mt-3">
        <h3 className="text-sm font-medium text-text-primary leading-snug">
          {member.name}
        </h3>
        {member.role && (
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-text-secondary">
            {member.role}
          </p>
        )}
      </div>
    </article>
  );
}

export function VoicePartRoster({ members }: VoicePartRosterProps) {
  const groups = VOICE_PARTS.map((part) => ({
    part,
    members: members.filter((m) => m.voicePart === part),
  })).filter((g) => g.members.length > 0);

  return (
    <div className="space-y-20">
      {groups.map(({ part, members: partMembers }) => (
        <FadeIn key={part}>
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8 pb-4 border-b border-border-color">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary">
                {part}
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-secondary tabular-nums">
                {VOICE_RANGE[part]} · {partMembers.length}{" "}
                {partMembers.length === 1 ? "voice" : "voices"}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9">
              {partMembers.map((member) => (
                <MemberTile key={member.id} member={member} />
              ))}
            </div>
          </section>
        </FadeIn>
      ))}
    </div>
  );
}
