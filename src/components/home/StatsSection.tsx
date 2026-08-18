import { FadeIn } from "@/components/ui/FadeIn";

const stats = [
  { value: "1987", label: "Established" },
  { value: "38", label: "Years Running" },
  { value: "300+", label: "Alumni" },
  { value: "5", label: "Studio Releases" },
];

export function StatsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 border-b border-border-color">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border-color border border-border-color rounded overflow-hidden">
          {stats.map((stat, i) => (
            <FadeIn key={stat.label} delay={i * 80}>
              <div className="bg-surface p-8 sm:p-10 flex flex-col items-center text-center">
                <span
                  className="text-4xl sm:text-5xl font-black text-text-primary leading-none"
                  style={{ letterSpacing: "-0.03em" }}
                >
                  {stat.value}
                </span>
                <span className="mt-2 text-text-secondary text-xs uppercase tracking-widest">
                  {stat.label}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
