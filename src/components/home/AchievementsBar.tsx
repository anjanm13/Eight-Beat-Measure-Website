const achievements = [
  "ICCA Quarterfinals 2024",
  "Best Original Arrangement 2023",
  "Est. 2015",
  "5 Studio Releases",
];

export function AchievementsBar() {
  return (
    <div className="bg-surface border-y border-border-color">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {achievements.map((item, i) => (
            <div key={i} className="flex items-center gap-8">
              <span className="text-text-secondary text-sm font-medium uppercase tracking-wide">
                {item}
              </span>
              {i < achievements.length - 1 && (
                <span className="hidden sm:block text-border-color">·</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
