import Image from "next/image";
import { VoicePartRoster } from "@/components/members/VoicePartRoster";
import { getMembers, getSiteSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Members · Eight Beat Measure",
};

export default async function MembersPage() {
  const [settings, members] = await Promise.all([
    getSiteSettings(),
    getMembers(),
  ]);

  const partCounts = {
    "Tenor I": members.filter((m) => m.voicePart === "Tenor I").length,
    "Tenor II": members.filter((m) => m.voicePart === "Tenor II").length,
    Baritone: members.filter((m) => m.voicePart === "Baritone").length,
    Bass: members.filter((m) => m.voicePart === "Bass").length,
  };

  return (
    <div>
      {/* Typographic header + unobstructed panoramic ensemble photograph */}
      <section className="pt-28 pb-14 sm:pt-32 sm:pb-16 px-4 sm:px-6 border-b border-border-color">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
                Current Ensemble · {members.length} Voices
              </p>
              <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight text-text-primary leading-[0.98]">
                The{" "}
                <span className="font-display italic font-normal text-accent">
                  Voices
                </span>
              </h1>
              <p className="mt-5 text-text-secondary text-base leading-relaxed max-w-xl">
                RIT&apos;s TTBB a cappella ensemble—spanning Tenor I, Tenor II, Baritone, and Bass across ICCA competitions, studio sessions, and campus concerts.
              </p>
            </div>

            {/* Voice-part chord tally */}
            <dl className="lg:col-span-5 grid grid-cols-4 gap-3 pt-4 lg:pt-0">
              {(Object.keys(partCounts) as Array<keyof typeof partCounts>).map(
                (part) => (
                  <div
                    key={part}
                    className="border-t border-border-strong pt-3"
                  >
                    <dd className="text-2xl font-semibold text-text-primary tabular-nums leading-none">
                      {partCounts[part]}
                    </dd>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-text-secondary mt-2">
                      {part}
                    </dt>
                  </div>
                )
              )}
            </dl>
          </div>

          {/* Unobscured group photograph */}
          <div className="mt-10 relative aspect-[16/10] sm:aspect-[21/9] rounded-sm overflow-hidden bg-surface border border-border-color">
            <Image
              src={settings.membersHeaderImageUrl}
              alt="Eight Beat Measure current members"
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: settings.membersHeaderImagePosition }}
            />
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <VoicePartRoster members={members} />
      </div>
    </div>
  );
}
