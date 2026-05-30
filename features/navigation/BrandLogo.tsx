import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const LOGO_SRC = "/logo/logo_beehive.png";

type BrandLogoSize = "sm" | "md" | "lg";

const sizeClasses: Record<BrandLogoSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

interface BrandLogoProps {
  href?: string;
  showText?: boolean;
  size?: BrandLogoSize;
  className?: string;
  textClassName?: string;
}

export function BrandLogo({
  href = "/",
  showText = true,
  size = "md",
  className,
  textClassName,
}: BrandLogoProps) {
  const content = (
    <div className={cn("flex items-center gap-2.5 group", className)}>
      <Image
        src={LOGO_SRC}
        alt="BEE-IT HIVE logo"
        width={56}
        height={56}
        className={cn("shrink-0 object-contain", sizeClasses[size])}
        priority
      />
      {showText && (
        <span
          className={cn(
            "text-xl font-extrabold tracking-wider text-foreground select-none",
            textClassName
          )}
        >
          BEE-IT <span className="font-light text-muted-foreground text-sm">HIVE</span>
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex">
        {content}
      </Link>
    );
  }

  return content;
}
