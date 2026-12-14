import { Star } from "lucide-react";

/** Read-only star row. Supports halves visually by filling the star that matches the rounded value. */
export function Stars({ value, size = "h-4 w-4", className = "" }: { value: number; size?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star key={index} className={`${size} ${value >= index - 0.25 ? "fill-amber-400 text-amber-400" : value >= index - 0.75 ? "fill-amber-400/50 text-amber-400" : "text-muted-foreground/40"}`} />
      ))}
    </span>
  );
}
