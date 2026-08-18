const items = [
  "ICCA Quarterfinals 2024",
  "Best Original Arrangement 2023",
  "5 Studio Releases",
  "300+ Alumni",
  "RIT's Premier A Cappella",
  "All Voice · No Instruments",
  "Northeast Touring Group",
];

const doubled = [...items, ...items];

export function MarqueeTicker() {
  return (
    <div className="overflow-hidden border-y border-border-color bg-surface py-3 select-none">
      <div className="flex w-max animate-marquee">
        {doubled.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-6 px-6 text-xs sm:text-sm font-semibold uppercase tracking-[0.15em] whitespace-nowrap"
          >
            <span className="text-accent text-xs">✦</span>
            <span className="text-text-secondary">{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
