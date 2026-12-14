/** Text wordmark: TOWN in the heading colour, PORT in the brand gradient. */
export function BrandLogo({ className = "text-[26px]", alt = "Townport", glass = false }: { className?: string; priority?: boolean; alt?: string; glass?: boolean }) {
  return (
    <span aria-label={alt} role="img" className={`inline-flex shrink-0 select-none items-baseline font-display font-extrabold uppercase leading-none tracking-[0.12em] ${className} ${glass ? "rounded-2xl bg-white/85 px-3 py-1.5 ring-1 ring-white/30 backdrop-blur-md" : ""}`}>
      <span className={glass ? "text-slate-900" : "text-foreground"}>Town</span>
      <span className="bg-gradient-to-r from-primary to-fuchsia-500 bg-clip-text text-transparent">Port</span>
    </span>
  );
}
