import { Briefcase, Car, Home, KeyRound, LayoutGrid, PawPrint, ShoppingBag, Users, Wrench, type LucideIcon } from "lucide-react";

/** One hue per category (never mixed inside a single gradient) so the grid is joyful but still tidy. */
export type CategoryLook = { icon: LucideIcon; tagline: string; icon_bg: string; wash: string; text: string; ring: string };

export const CATEGORY_LOOKS: Record<string, CategoryLook> = {
  vehicles: { icon: Car, tagline: "Cars, bikes, scooters", icon_bg: "from-blue-500 to-blue-700", wash: "from-blue-500/15", text: "text-blue-600", ring: "hover:border-blue-400/60" },
  "for-rent": { icon: KeyRound, tagline: "Rooms, flats, shops", icon_bg: "from-indigo-500 to-indigo-700", wash: "from-indigo-500/15", text: "text-indigo-600", ring: "hover:border-indigo-400/60" },
  pets: { icon: PawPrint, tagline: "Dogs, cats, supplies", icon_bg: "from-orange-400 to-orange-600", wash: "from-orange-500/15", text: "text-orange-600", ring: "hover:border-orange-400/60" },
  "items-for-sale": { icon: ShoppingBag, tagline: "Phones, furniture, more", icon_bg: "from-teal-400 to-teal-600", wash: "from-teal-500/15", text: "text-teal-600", ring: "hover:border-teal-400/60" },
  services: { icon: Wrench, tagline: "Repairs, tutors, events", icon_bg: "from-amber-400 to-amber-600", wash: "from-amber-500/15", text: "text-amber-600", ring: "hover:border-amber-400/60" },
  "real-estate": { icon: Home, tagline: "Buy or sell property", icon_bg: "from-emerald-400 to-emerald-600", wash: "from-emerald-500/15", text: "text-emerald-600", ring: "hover:border-emerald-400/60" },
  community: { icon: Users, tagline: "Classes, groups, events", icon_bg: "from-violet-500 to-violet-700", wash: "from-violet-500/15", text: "text-violet-600", ring: "hover:border-violet-400/60" },
  jobs: { icon: Briefcase, tagline: "Full time, part time, gigs", icon_bg: "from-rose-400 to-rose-600", wash: "from-rose-500/15", text: "text-rose-600", ring: "hover:border-rose-400/60" },
  "local-pros": { icon: Wrench, tagline: "Plumbers, electricians...", icon_bg: "from-sky-400 to-sky-600", wash: "from-sky-500/15", text: "text-sky-600", ring: "hover:border-sky-400/60" },
};

export const lookOf = (slug: string): CategoryLook => CATEGORY_LOOKS[slug] || { icon: LayoutGrid, tagline: "Browse listings", icon_bg: "from-slate-500 to-slate-700", wash: "from-slate-500/15", text: "text-slate-600", ring: "hover:border-slate-400/60" };
