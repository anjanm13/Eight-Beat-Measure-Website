import Image from "next/image";

interface GroupLogoProps {
  className?: string;
  size?: number;
}

export function GroupLogo({ className, size = 200 }: GroupLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="Eight Beat Measure"
      width={size}
      height={size}
      className={className}
      priority
    />
  );
}
