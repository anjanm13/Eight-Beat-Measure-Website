import { SectionHeading } from "@/components/ui/SectionHeading";

function IconInstagram() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

const placeholderPosts = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  label: `Post ${i + 1}`,
}));

export function InstagramGrid() {
  return (
    <section className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="flex items-end justify-between mb-8">
        <SectionHeading
          title="Follow Along"
          subtitle="@eightbeatmeasure"
        />
        <a
          href="#"
          className="hidden sm:flex items-center gap-2 text-text-secondary hover:text-accent text-sm transition-colors duration-150"
        >
          <IconInstagram />
          View on Instagram
        </a>
      </div>

      {/* 3×2 grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-2">
        {placeholderPosts.map((post) => (
          <a
            key={post.id}
            href="#"
            className="group relative aspect-square bg-surface overflow-hidden"
          >
            <div className="absolute inset-0 flex items-center justify-center text-border-color text-xs">
              [Photo {post.id}]
            </div>
            <div className="absolute inset-0 bg-accent/0 group-hover:bg-accent/10 transition-colors duration-200" />
          </a>
        ))}
      </div>

      <div className="mt-4 sm:hidden text-center">
        <a
          href="#"
          className="text-text-secondary hover:text-accent text-sm transition-colors"
        >
          @eightbeatmeasure
        </a>
      </div>
    </section>
  );
}
