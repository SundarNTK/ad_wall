import Image from "next/image";

/**
 * Town Port full logo (public/TownPort.jpeg, white background).
 * Light theme: the white is multiplied away so it sits straight on the page.
 * Dark theme (or glass=true): a soft white plate sits behind it so the navy letters read.
 */
export function BrandLogo({ className = "h-[40px]", priority = false, alt = "Town Port", glass = false }: { className?: string; priority?: boolean; alt?: string; glass?: boolean }) {
  const plate = "rounded-2xl bg-white px-2.5 py-1 ring-1 ring-white/30";
  return (
    <span className={`inline-flex shrink-0 items-center ${glass ? plate : "dark:rounded-2xl dark:bg-white dark:px-2.5 dark:py-1 dark:ring-1 dark:ring-white/30"}`}>
      <Image src="/TownPort.jpeg" alt={alt} width={1228} height={364} priority={priority} className={`${className} w-auto ${glass ? "" : "mix-blend-multiply"}`} />
    </span>
  );
}

/** Town Port icon mark (public/TownPort-Icon.jpg) for tight spaces. */
export function BrandIcon({ className = "h-10 w-10" }: { className?: string }) {
  return <Image src="/TownPort-Icon.jpg" alt="Town Port" width={724} height={531} className={`${className} object-contain mix-blend-multiply dark:rounded-lg dark:bg-white dark:mix-blend-normal`} />;
}
