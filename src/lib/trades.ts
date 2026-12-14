/** The skilled trades shown in the Local Pros directory. Slugs match the subcategories created by scripts/seed-pros.ts. */
export const PROS_CATEGORY = "local-pros";

export const TRADES = [
  { name: "Plumber", slug: "plumber", image: "https://images.unsplash.com/photo-1676210134188-4c05dd172f89", icon: "Droplets", accent: "text-sky-400", color: "from-sky-400 to-blue-600", tip: "Leaks, taps, pipes, bathroom fittings" },
  { name: "Electrician", slug: "electrician", image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e", icon: "Zap", accent: "text-amber-300", color: "from-amber-300 to-orange-500", tip: "Wiring, fans, lights, switchboards" },
  { name: "Carpenter", slug: "carpenter", image: "https://images.unsplash.com/photo-1779031242515-205111711b23", icon: "Hammer", accent: "text-orange-400", color: "from-orange-400 to-amber-700", tip: "Furniture, doors, wardrobes, repairs" },
  { name: "Painter", slug: "painter", image: "https://images.unsplash.com/photo-1717281234297-3def5ae3eee1", icon: "PaintRoller", accent: "text-fuchsia-400", color: "from-fuchsia-400 to-purple-600", tip: "Home painting, polish, waterproofing" },
  { name: "Mason", slug: "mason", image: "https://images.unsplash.com/photo-1788330937240-99666c5a078f", icon: "BrickWall", accent: "text-stone-400", color: "from-stone-400 to-red-700", tip: "Construction, tiles, plastering" },
  { name: "AC & Appliance Repair", slug: "ac-appliance-repair", image: "https://images.unsplash.com/photo-1792799881226-e841c0f9c125", icon: "Snowflake", accent: "text-cyan-300", color: "from-cyan-300 to-teal-600", tip: "AC, fridge, washing machine, TV" },
  { name: "Mechanic", slug: "mechanic", image: "https://images.unsplash.com/photo-1615906655593-ad0386982a0f", icon: "Wrench", accent: "text-slate-400", color: "from-slate-400 to-slate-700", tip: "Bike and car repair and service" },
  { name: "Driver", slug: "driver", image: "https://images.unsplash.com/photo-1642167177659-4ae9ff6eaec3", icon: "Car", accent: "text-indigo-400", color: "from-indigo-400 to-violet-600", tip: "Car and auto drivers, daily or trips" },
  { name: "Welder", slug: "welder", image: "https://images.unsplash.com/photo-1455165814004-1126a7199f9b", icon: "Flame", accent: "text-red-400", color: "from-red-400 to-orange-600", tip: "Gates, grills, roofing, fabrication" },
  { name: "Gardener", slug: "gardener", image: "https://images.unsplash.com/photo-1758524053218-a80cebab26ad", icon: "Sprout", accent: "text-lime-400", color: "from-lime-400 to-green-600", tip: "Garden care, lawn, plants" },
  { name: "Cook & Catering", slug: "cook-catering", image: "https://images.unsplash.com/photo-1775403834271-619d9a264f0e", icon: "ChefHat", accent: "text-rose-400", color: "from-rose-400 to-pink-600", tip: "Home cooks, event catering" },
  { name: "Home Cleaner", slug: "home-cleaner", image: "https://images.unsplash.com/photo-1758273238415-01ec03d9ef27", icon: "Sparkles", accent: "text-emerald-300", color: "from-emerald-300 to-teal-500", tip: "Deep cleaning, maids, sanitising" },
] as const;

export type Trade = (typeof TRADES)[number];

export const AVAILABILITY = ["Available now", "Same day", "Weekdays only", "Weekends only", "By appointment"];
export const CHARGES = ["Per visit", "Per hour", "Per day", "Quote after inspection"];

/** Areas people can pick when they do not want to share their device location. */
export const AREAS: { name: string; lat: number; lng: number }[] = [
  { name: "Pondicherry centre", lat: 11.9416, lng: 79.8083 },
  { name: "White Town", lat: 11.934, lng: 79.836 },
  { name: "Muthialpet", lat: 11.934, lng: 79.833 },
  { name: "Lawspet", lat: 11.9667, lng: 79.8 },
  { name: "Reddiarpalayam", lat: 11.956, lng: 79.819 },
  { name: "Mudaliarpet", lat: 11.915, lng: 79.81 },
  { name: "Ariyankuppam", lat: 11.9, lng: 79.82 },
  { name: "Villianur", lat: 11.91, lng: 79.75 },
  { name: "Kalapet", lat: 12.01, lng: 79.85 },
];
