"use client";

import { PAID_ADS } from "@/lib/features";
import { Dropdown } from "@/components/shared/dropdown";
import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Facebook, Megaphone, Heart, Home, Wrench, Instagram, LayoutGrid, Linkedin, LogOut, MapPin, Menu, MessageSquare, Moon, Plus, Search, Settings, Sun, UserRound, X, Youtube, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { api } from "@/lib/client";
import { ScrollProgress } from "@/components/customer/fx";
import type { SessionUser } from "@/types";

type CategoryLink = { name: string; slug: string };
type PlaceLink = { slug: string; city: string };

function Brand({ siteName, priority = false }: { siteName: string; priority?: boolean }) {
  return <BrandLogo alt={siteName} priority={priority} className="h-12 sm:h-14" />;
}

export function Header({ siteName, categories, locations }: { siteName: string; categories: CategoryLink[]; locations: PlaceLink[] }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    api<{ user: SessionUser }>("/api/auth/me").then((result) => setUser(result.success ? result.data?.user || null : null));
  }, [pathname]);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenu(false);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="glass sticky top-0 z-40 border-b">
      <div className="mx-auto flex items-center gap-3 px-4 py-2.5 sm:px-8 md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-4 lg:px-16 xl:px-24 2xl:px-32">
        <Link href="/" className="shrink-0 transition hover:scale-105 active:scale-95" aria-label={siteName}>
          <Brand siteName={siteName} priority />
        </Link>
        <form action="/search" className="hidden min-w-0 w-full max-w-3xl items-center justify-self-center overflow-hidden rounded-full border bg-card py-1 pl-4 pr-1 shadow-soft transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 md:flex">
          <LayoutGrid className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Dropdown bare name="category" defaultValue="" aria-label="Category" placeholder="All categories" className="w-[8rem] shrink-0 xl:w-[9rem]">
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </Dropdown>
          <span className="mx-2 h-5 w-px bg-border" />
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input name="q" aria-label="Search ads" placeholder="Search ads" className="w-full min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none" />
          <span className="mx-1 hidden h-5 w-px bg-border min-[1800px]:block" />
          <MapPin className="hidden h-4 w-4 shrink-0 text-primary min-[1800px]:block" />
          <Dropdown bare name="loc" defaultValue={locations.find((item) => item.slug === "pondy")?.slug || locations[0]?.slug || ""} aria-label="Location" placeholder="Anywhere" className="hidden w-[7rem] shrink-0 min-[1800px]:block">
            <option value="">Anywhere</option>
            {locations.map((item) => <option key={item.slug} value={item.slug}>{item.city}</option>)}
          </Dropdown>
          <button aria-label="Search" className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground">
            <Search className="h-4 w-4" /> <span className="hidden 2xl:inline">Search</span>
          </button>
        </form>
        <div className="ml-auto hidden shrink-0 items-center gap-2 justify-self-end md:flex">
          <Link href="/" className="group/tip relative hidden items-center gap-1.5 rounded-full border bg-card px-3 py-2.5 text-sm font-semibold hover:bg-muted xl:inline-flex">
            <Home className="h-4 w-4" /> <span className="hidden min-[1800px]:inline">Home</span><span role="tooltip" className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-lg transition duration-150 group-hover/tip:translate-y-0.5 group-hover/tip:opacity-100 group-focus-visible/tip:opacity-100 min-[1800px]:hidden dark:bg-white dark:text-slate-900">Home</span>
          </Link>
          <Link href="/pros" className="group/tip relative inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-2.5 text-sm font-semibold hover:bg-muted">
            <Wrench className="h-4 w-4" /> <span className="hidden min-[1800px]:inline">Local Pros</span><span role="tooltip" className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-lg transition duration-150 group-hover/tip:translate-y-0.5 group-hover/tip:opacity-100 group-focus-visible/tip:opacity-100 min-[1800px]:hidden dark:bg-white dark:text-slate-900">Local Pros</span>
          </Link>
          {PAID_ADS && (<Link href="/advertise" className="group/tip relative inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-2.5 text-sm font-semibold hover:bg-muted">
            <Megaphone className="h-4 w-4" /> <span className="hidden min-[1800px]:inline">Advertise</span><span role="tooltip" className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-lg transition duration-150 group-hover/tip:translate-y-0.5 group-hover/tip:opacity-100 group-focus-visible/tip:opacity-100 min-[1800px]:hidden dark:bg-white dark:text-slate-900">Advertise</span>
          </Link>)}
          <button aria-label="Toggle color theme" title="Light / dark mode" className="group/tip relative grid h-10 w-10 place-items-center rounded-full border bg-card" onClick={() => setTheme(isDark ? "light" : "dark")}>
            <Sun className="hidden h-4 w-4 dark:block" />
            <Moon className="h-4 w-4 dark:hidden" />
          </button>
          <Link href="/post" className="btn-shine bg-sunrise inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:scale-105 active:scale-95">
            <Plus className="h-4 w-4" /> Create ad
          </Link>
          {user ? (
            <div className="relative">
              <button className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm" onClick={() => setMenu((value) => !value)} aria-expanded={menu}>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-muted"><UserRound className="h-4 w-4" /></span>
                {user.name.split(" ")[0]}
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 mt-2 w-52 rounded-2xl border bg-card p-2 shadow-soft">
                    <Link className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-muted" href="/" onClick={() => setMenu(false)}><Home className="h-4 w-4" /> Home</Link>
                    <Link className="block rounded-xl px-3 py-2 text-sm hover:bg-muted" href="/account" onClick={() => setMenu(false)}>My Ads</Link>
                    <Link className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-muted" href="/account?tab=favorites" onClick={() => setMenu(false)}><Heart className="h-4 w-4" /> Favorites</Link>
                    <Link className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-muted" href="/account?tab=messages" onClick={() => setMenu(false)}><MessageSquare className="h-4 w-4" /> Messages</Link>
                    <Link className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-muted" href="/account?tab=settings" onClick={() => setMenu(false)}><Settings className="h-4 w-4" /> Settings</Link>
                    <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-muted" onClick={logout}><LogOut className="h-4 w-4" /> Logout</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-3 py-2 text-sm font-medium">Login</Link>
              <Link href="/register" className="rounded-full border px-3 py-2 text-sm font-semibold">Register</Link>
            </>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2 md:hidden">
          <button aria-label="Toggle color theme" className="grid h-9 w-9 place-items-center rounded-full border bg-card" onClick={() => setTheme(isDark ? "light" : "dark")}>
            <Sun className="hidden h-4 w-4 dark:block" />
            <Moon className="h-4 w-4 dark:hidden" />
          </button>
          <button className="rounded-full border p-2" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      <ScrollProgress />
      <form action="/search" className="mx-auto flex gap-2 px-4 sm:px-8 pb-3 md:hidden">
        <input name="q" aria-label="Search ads" placeholder="Search for..." className="min-w-0 flex-1 rounded-full border bg-card px-4 py-2 text-sm outline-none" />
        <button className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Search</button>
      </form>
      {mounted && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] bg-black/50 md:hidden" onClick={() => setOpen(false)}>
              <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-card shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <div className="flex items-center justify-between border-b px-5 py-4">
                  <Brand siteName={siteName} />
                  <button aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-full border" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 py-4">
                  {user && <p className="mb-3 flex items-center gap-2 rounded-2xl bg-muted px-3 py-2.5 text-sm font-semibold"><UserRound className="h-4 w-4 text-primary" /> {user.name}</p>}
                  <nav className="grid gap-1 text-[15px] font-medium">
                    {([
                      ["/", "Home", Home],
                      ["/pros", "Local Pros", Wrench],
                      ["/search", "Browse ads", Search],
                    ].filter(([href]) => PAID_ADS || href !== "/advertise") as unknown as readonly (readonly [string, string, LucideIcon])[]).map(([href, label, Icon]) => (
                      <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 ${pathname === href ? "bg-primary/10 text-primary" : "hover:bg-muted"}`}><Icon className="h-5 w-5" /> {label}</Link>
                    ))}
                    {user && (
                      <>
                        <p className="mt-3 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Your account</p>
                        {([
                          ["/account", "My Ads", LayoutGrid],
                          ["/account?tab=favorites", "Favorites", Heart],
                          ["/account?tab=messages", "Messages", MessageSquare],
                          ["/account?tab=settings", "Settings", Settings],
                        ] as const).map(([href, label, Icon]) => (
                          <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-muted"><Icon className="h-5 w-5" /> {label}</Link>
                        ))}
                      </>
                    )}
                  </nav>
                </div>
                <div className="grid gap-2 border-t p-4 pb-safe">
                  <Link href="/post" onClick={() => setOpen(false)} className="bg-sunrise inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-center font-bold text-white"><Plus className="h-4 w-4" /> Create ad</Link>
                  {user ? (
                    <button onClick={logout} className="inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 font-semibold"><LogOut className="h-4 w-4" /> Logout</button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link href="/login" onClick={() => setOpen(false)} className="rounded-full border px-4 py-3 text-center font-semibold">Login</Link>
                      <Link href="/register" onClick={() => setOpen(false)} className="rounded-full border px-4 py-3 text-center font-semibold">Register</Link>
                    </div>
                  )}
                </div>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}

export function Footer({ siteName }: { siteName: string }) {
  return (
    <footer className="relative mt-10 overflow-hidden border-t bg-card/90">
      <div className="bg-aurora absolute inset-x-0 top-0 h-[3px]" />
      <div className="pointer-events-none absolute -left-20 top-10 h-56 w-56 animate-drift rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-primary/10 to-transparent" />
      <div className="relative mx-auto grid gap-8 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 py-10 sm:grid-cols-2 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Brand siteName={siteName} />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{siteName} is your local marketplace to buy, sell, rent, and more.</p>
          <div className="mt-4 flex gap-2 text-muted-foreground">
            {([
              ["facebook", Facebook],
              ["youtube", Youtube],
              ["linkedin", Linkedin],
              ["instagram", Instagram],
            ] as const).map(([name, Icon]) => (
              <span key={name} className="grid h-9 w-9 place-items-center rounded-full border transition hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"><Icon className="h-4 w-4" /></span>
            ))}
          </div>
        </div>
        <div>
          <p className="font-display text-sm font-bold">About</p>
          <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <Link href="/about" className="hover:text-foreground">About us</Link>
            <Link href="/pros" className="hover:text-foreground">Local Pros</Link>
            {PAID_ADS && <Link href="/advertise" className="hover:text-foreground">Advertise</Link>}
            <Link href="/help" className="hover:text-foreground">Help / FAQ</Link>
            <Link href="/safety" className="hover:text-foreground">Safety tips</Link>
            <Link href="/locations" className="hover:text-foreground">Locations</Link>
          </div>
        </div>
        <div>
          <p className="font-display text-sm font-bold">Terms</p>
          <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/contact" className="hover:text-foreground">Contact</Link>
            <Link href="/terms" className="hover:text-foreground">Terms of use</Link>
            <Link href="/post" className="hover:text-foreground">Post an ad</Link>
          </div>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Meet in public, never wire money to a stranger, and verify the item before you pay.</p>
          <Link href="/post" className="btn-shine bg-aurora mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-glow transition hover:scale-105 active:scale-95"><Plus className="h-4 w-4" /> Create your ad</Link>
        </div>
      </div>
    </footer>
  );
}
