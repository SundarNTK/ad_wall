"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Home, LayoutGrid, Plus, Search, UserRound } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/locations", label: "Places", icon: LayoutGrid },
  { href: "/post", label: "Post", icon: Plus, primary: true },
  { href: "/search", label: "Search", icon: Search },
  { href: "/account", label: "Account", icon: UserRound },
];

/** Thumb-friendly bottom tab bar on phones, plus a back-to-top button once the page is scrolled. */
export function MobileNav() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-24 right-4 z-40 grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow transition active:scale-90 md:bottom-6"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
      <nav aria-label="Main" className="glass pb-safe fixed inset-x-0 bottom-0 z-40 border-t md:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5 items-end px-2 pt-1.5">
          {tabs.map((tab) => {
            const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            const Icon = tab.icon;
            return (
              <li key={tab.href} className="flex justify-center">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold transition active:scale-90 ${tab.primary ? "-mt-5" : "py-1"} ${active && !tab.primary ? "text-primary" : "text-muted-foreground"}`}
                >
                  {tab.primary ? (
                    <span className="bg-aurora grid h-12 w-12 place-items-center rounded-full text-white shadow-glow ring-4 ring-background"><Icon className="h-6 w-6" /></span>
                  ) : (
                    <span className="relative grid h-7 w-10 place-items-center">
                      {active && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-primary/12" />}
                      <Icon className="relative h-5 w-5" />
                    </span>
                  )}
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
