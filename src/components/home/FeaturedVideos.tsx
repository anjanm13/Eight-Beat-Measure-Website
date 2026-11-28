import { ArrowUpRight, Play } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { FeaturedVideo } from "@/types";

interface FeaturedVideosProps {
  videos: FeaturedVideo[];
  youtubeChannelUrl?: string;
}

function VideoCard({ video }: { video: FeaturedVideo }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative rounded-sm overflow-hidden bg-surface border border-border-color aspect-video">
        {video.youtubeVideoId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeVideoId}?rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface-elevated">
            <div className="w-12 h-12 rounded-full border border-border-strong flex items-center justify-center">
              <Play size={18} className="text-text-secondary ml-0.5" />
            </div>
            <p className="text-text-secondary text-xs font-mono uppercase tracking-widest">
              {video.title}
            </p>
          </div>
        )}
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="text-text-primary text-sm font-medium">{video.title}</p>
          {video.subtitle && (
            <p className="text-text-secondary text-xs mt-0.5">{video.subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function FeaturedVideos({
  videos,
  youtubeChannelUrl = "https://www.youtube.com/@8BeatMeasure",
}: FeaturedVideosProps) {
  if (videos.length === 0) return null;

  return (
    <section className="py-24 sm:py-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-12 flex items-end justify-between gap-6 flex-wrap">
          <SectionHeading
            eyebrow="Live Performance"
            title="Watch us on stage"
            subtitle="Recent concerts, ICCA competition sets, and studio sessions."
          />
          <a
            href={youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary hover:text-text-primary text-sm transition-colors inline-flex items-center gap-1.5 group shrink-0"
          >
            <span>YouTube channel</span>
            <ArrowUpRight
              size={14}
              className="text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {videos.map((video, i) => (
            <FadeIn key={video.id} delay={i * 80}>
              <VideoCard video={video} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
