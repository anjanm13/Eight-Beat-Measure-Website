import Image from "next/image";
import { VoicePartRoster } from "@/components/members/VoicePartRoster";
import { members } from "@/data/members";

export const metadata = {
  title: "Members · Eight Beat Measure",
};

export default function MembersPage() {
  const partCounts = {
    "Tenor I": members.filter((m) => m.voicePart === "Tenor I").length,
    "Tenor II": members.filter((m) => m.voicePart === "Tenor II").length,
    Baritone: members.filter((m) => m.voicePart === "Baritone").length,
    Bass: members.filter((m) => m.voicePart === "Bass").length,
  };

  return (
    <div>
      {/* Page header with real group photo backdrop */}
      <div className="relative border-b border-border-color overflow-hidden film-grain min-h-[60vh] flex items-start">
        <div className="absolute inset-0">
          <Image
            src="/photos/group-circle-blue-tint.jpg"
            alt="Eight Beat Measure current members"
            fill
            className="object-cover object-[center_30%]"
            priority
          />
          {/* This promo shot is on a light backdrop, so the left scrim runs
              heavier than the other page headers to keep the copy readable. */}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-background/20" />
        </div>

        <div className="relative w-full max-w-6xl mx-auto pt-36 pb-24 px-4 sm:px-6">
          <h1
            className="text-5xl sm:text-7xl font-black text-text-primary leading-[0.95]"
            style={{ letterSpacing: "-0.03em" }}
          >
            The <span className="font-display italic text-accent">Voices</span>
          </h1>
          <p className="mt-6 text-text-secondary max-w-2xl leading-relaxed">
            Eight Beat Measure is RIT&apos;s premier TTBB a cappella group — Tenor I, Tenor II, Baritone, and Bass.
            Founded in 1987 as the RIT Men&apos;s Octet, we&apos;ve grown into a {members.length}-member ensemble that 
            competes in ICCA regionals, performs across Rochester, and records original studio releases. 
          </p>

          {/* Voice-part tally strip — like a chord chart */}
          <div className="mt-10 grid grid-cols-4 gap-4 max-w-2xl">
            {(Object.keys(partCounts) as Array<keyof typeof partCounts>).map((part) => (
              <div key={part} className="border-l-2 border-accent/60 pl-3">
                <p className="text-3xl font-black text-text-primary tabular-nums leading-none">
                  {partCounts[part]}
                </p>
                <p className="text-text-secondary text-[10px] uppercase tracking-widest mt-2">
                  {part}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <VoicePartRoster members={members} />
      </div>
    </div>
  );
}
