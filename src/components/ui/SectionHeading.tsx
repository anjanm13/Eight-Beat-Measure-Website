import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  className?: string;
  centered?: boolean;
}

export function SectionHeading({
  title,
  subtitle,
  className,
  centered = false,
}: SectionHeadingProps) {
  return (
    <div className={cn(centered && "text-center", className)}>
      <h2 className="text-3xl font-bold tracking-tight text-text-primary">
        {title}
      </h2>
      <div
        className={cn(
          "mt-2 h-0.5 w-10 bg-accent",
          centered && "mx-auto"
        )}
      />
      {subtitle && (
        <p className="mt-4 text-text-secondary leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
