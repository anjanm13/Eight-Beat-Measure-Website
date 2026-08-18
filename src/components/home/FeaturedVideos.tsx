import { Play } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface VideoCardProps {
  videoId?: string;
  title: string;
  subtitle?: string;
  large?: boolean;
}

const FEATURED_VIDEOS: Omit<VideoCardProps, "large">[] = [
  {
    videoId: "4eV1QJ29Onc",
    title: "Chill Beats 2026",
    subtitle: "Our most recent concert",
  },
  {
    videoId: "279axpaHUvo",
    title: "ICCA 2025 Central Quarterfinal",
    subtitle: "Competing in the Northeast",
  },
];

function VideoCard({ videoId, title, subtitle, large }: VideoCardProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className={`relative rounded overflow-hidden bg-surface border border-border-color ${large ? "aspect-video" : "aspect-video"}`}>
        {videoId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          /* Placeholder shown until real video IDs are added */
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface-elevated">
            <div className="w-14 h-14 rounded-full border border-border-color flex items-center justify-center">
              <Play size={20} className="text-text-secondary ml-1" />
            </div>
            <p className="text-text-secondary text-xs uppercase tracking-widest">
              {title}
            </p>
          </div>
        )}
      </div>
      <div>
        <p className="text-text-primary text-sm font-medium">{title}</p>
        {subtitle && <p className="text-text-secondary text-xs mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

export function FeaturedVideos() {
  return (
    <section className="py-20 px-4 sm:px-6 border-b border-border-color">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-10">
          <SectionHeading
            title="Watch Us Perform"
            subtitle="Catch our latest performances and competition sets on YouTube."
          />
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {FEATURED_VIDEOS.map((video, i) => (
            <FadeIn key={i} delay={i * 120}>
              <VideoCard {...video} />
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={250}>
          <div className="mt-8 flex items-center gap-3">
            <div className="h-px flex-1 bg-border-color" />
            <a
              href="https://www.youtube.com/@8BeatMeasure"
              className="text-text-secondary hover:text-accent text-sm transition-colors duration-150 flex items-center gap-2 shrink-0"
            >
              More on YouTube
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
                <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
              </svg>
            </a>
            <div className="h-px flex-1 bg-border-color" />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
