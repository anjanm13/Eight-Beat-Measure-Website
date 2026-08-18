import Image from "next/image";
import { cn } from "@/lib/utils";

interface PlaceholderImageProps {
  width: number;
  height: number;
  label?: string;
  className?: string;
  fill?: boolean;
  priority?: boolean;
}

export function PlaceholderImage({
  width,
  height,
  label = "Photo",
  className,
  fill = false,
  priority = false,
}: PlaceholderImageProps) {
  const encodedLabel = encodeURIComponent(label);
  const src = `https://placehold.co/${width}x${height}/141414/a0a0a0?text=${encodedLabel}`;

  if (fill) {
    return (
      <Image
        src={src}
        alt={label}
        fill
        className={cn("object-cover", className)}
        priority={priority}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={label}
      width={width}
      height={height}
      className={cn("object-cover", className)}
      priority={priority}
    />
  );
}
