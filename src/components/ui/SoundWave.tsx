interface SoundWaveProps {
  bars?: number;
  height?: number;
  gap?: number;
  barWidth?: number;
  className?: string;
  color?: string;
}

// Animated equalizer bars — the signature visual of a music group.
// Delays are staggered pseudo-randomly so the bars feel alive.
export function SoundWave({
  bars = 5,
  height = 20,
  gap = 3,
  barWidth = 3,
  className = "",
  color = "currentColor",
}: SoundWaveProps) {
  const delays = [0, 0.25, 0.55, 0.15, 0.4, 0.7, 0.05, 0.35];

  return (
    <div
      className={`inline-flex items-end ${className}`}
      style={{ gap, height }}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="eq-bar block rounded-full"
          style={{
            width: barWidth,
            height: "100%",
            background: color,
            animationDelay: `-${delays[i % delays.length]}s`,
          }}
        />
      ))}
    </div>
  );
}
