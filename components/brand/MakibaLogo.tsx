import { cn } from "@/lib/utils";

interface MakibaLogoProps {
  className?: string;
  variant?: "full" | "symbol";
  theme?: "light" | "dark" | "white";
}

export function MakibaLogo({
  className,
  variant = "full",
  theme = "light",
}: MakibaLogoProps) {
  const symbolColor = theme === "light" ? "#1E6BB8" : theme === "dark" ? "#3B8DD9" : "#FFFFFF";
  const textColor = theme === "light" ? "#1A2B3C" : theme === "dark" ? "#FFFFFF" : "#FFFFFF";

  // Original geometric M symbol - interlocking squares forming an M
  const MakibaSymbol = ({ size = "h-8 w-8" }: { size?: string }) => (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={size}
      aria-label="Makiba"
    >
      {/* Outer frame - square with notch */}
      <path
        d="M4 4h32v32H4V4z"
        stroke={symbolColor}
        strokeWidth="3"
        fill="none"
      />
      {/* Inner M shape formed by geometric squares */}
      <path
        d="M10 10h8v8h-8v-8z"
        stroke={symbolColor}
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M22 10h8v8h-8v-8z"
        stroke={symbolColor}
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M16 16h8v8h-8v-8z"
        stroke={symbolColor}
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M10 22h8v8h-8v-8z"
        stroke={symbolColor}
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d="M22 22h8v8h-8v-8z"
        stroke={symbolColor}
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );

  if (variant === "symbol") {
    return (
      <div className={cn("flex-shrink-0", className)}>
        <MakibaSymbol size="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <MakibaSymbol size="h-8 w-8" />
      <span
        className="font-display text-xl font-bold tracking-tight"
        style={{ color: textColor }}
      >
        Makiba
      </span>
    </div>
  );
}
