import Image from "next/image";
import type { Member } from "@/types";

interface MemberCardProps {
  member: Member;
}

export function MemberCard({ member }: MemberCardProps) {
  return (
    <div className="relative flex-shrink-0 w-56 rounded overflow-hidden group">
      <div
        className="relative aspect-[3/4] bg-surface overflow-hidden"
        style={{ animation: "memberReveal 0.9s cubic-bezier(0.16, 1, 0.3, 1) both" }}
      >
        <Image
          src={member.imageUrl}
          alt={member.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4">
        <p className="text-text-primary font-semibold text-sm leading-tight">{member.name}</p>
        <p className="text-accent text-xs mt-0.5">{member.voicePart}</p>
        {member.role && (
          <p className="text-text-secondary text-xs mt-0.5">{member.role}</p>
        )}
      </div>
    </div>
  );
}
