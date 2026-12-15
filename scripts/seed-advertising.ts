/**
 * Adds the advertising masters (ad spaces with photos, flex/billboard sizes, durations, promotion plans)
 * and a set of sample advertisers and campaigns in every state of the flow.
 * Safe to run more than once: it only adds or refreshes records it created, and never deletes anything.
 *
 *   npm run seed:ads
 */
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const img = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
const slugify = (input: string) => input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---- masters ---------------------------------------------------------------------------------

const IMG = {
  heritage: "1588623598822-9ff0cd048b8a", // Pondicherry French Quarter frontage
  chennaiRoad: "1654090635594-24ac3d1f65ec", // Chennai main road
  marketAutos: "1769288622311-e9245e6974eb", // autos beside market shops
  bazaar: "1594761047831-e95256994bcc", // bazaar stall and auto
  marina: "1654366734428-5c1c467e4f98", // Marina Beach, Chennai
  greenAuto: "1760818859899-601cbb015261", // CNG auto on a tree-lined road
  autoJam: "1532633130319-f16ab0a3a9c4", // autos and bus in traffic
};

// "was" renames an earlier version of the same space so reruns update it instead of adding a duplicate.
// Billboards start switched off ("coming soon"). Switch them on in Admin > Ad Spaces and they appear on the site.
const places: { name: string; was?: string; kind: "site" | "flex" | "billboard"; locationName: string; city: string; image: string; ratePerDay: number; description: string; off?: boolean }[] = [
  { name: "Home Page Spotlight", kind: "site", locationName: "Town Port home page", city: "", image: img(IMG.bazaar), ratePerDay: 250, description: "The first thing every visitor sees: the cinematic hero carousel and spotlight rows on the Town Port home page." },
  { name: "Category Page Banner", kind: "site", locationName: "Top of every category page", city: "", image: img(IMG.marketAutos), ratePerDay: 120, description: "A wide banner above the listings on category pages, so your ad appears next to the category buyers are browsing." },
  { name: "Search Results Top Slot", kind: "site", locationName: "Above search results", city: "", image: img(IMG.chennaiRoad), ratePerDay: 90, description: "Shown above the results when people search, so your offer is seen at the moment they are looking." },
  { name: "Beach Road Junction", kind: "flex", locationName: "Beach Road, near the Gandhi statue", city: "Pondy", image: img(IMG.greenAuto), ratePerDay: 150, description: "A busy seafront road with heavy walking, auto and two-wheeler traffic all day." },
  { name: "Rue Dumas Heritage Wall", was: "MG Road Signal", kind: "flex", locationName: "Rue Dumas, White Town", city: "Pondy", image: img(IMG.heritage), ratePerDay: 180, description: "In the French Quarter, where tourists and locals walk the heritage streets all day." },
  { name: "MG Road Signal", kind: "flex", locationName: "MG Road traffic signal", city: "Pondy", image: img(IMG.autoJam), ratePerDay: 130, description: "Drivers and auto riders wait here at every signal cycle, which gives your flex long, steady viewing time." },
  { name: "Anna Salai Roadside Hoarding", was: "Tower Plaza Facade", kind: "flex", locationName: "Anna Salai, near the bus stop", city: "Chennai", image: img(IMG.chennaiRoad), ratePerDay: 220, description: "A roadside hoarding on a main arterial road with constant bus and car traffic." },
  { name: "Marina Promenade Frontage", kind: "flex", locationName: "Marina Beach service road", city: "Chennai", image: img(IMG.marina), ratePerDay: 200, description: "Next to Marina Beach, with heavy weekend and evening footfall." },
  { name: "Market Road Auto Stand", was: "Highway Fuel Station", kind: "flex", locationName: "Gandhipuram market road", city: "Coimbatore", image: img(IMG.marketAutos), ratePerDay: 120, description: "A busy market road lined with shops and an auto stand, with shoppers passing all day." },
  { name: "Bazaar Street Shopfront", kind: "flex", locationName: "Nehru Street bazaar", city: "Pondy", image: img(IMG.bazaar), ratePerDay: 110, description: "A crowded bazaar street where shoppers browse stall by stall." },
  // coming soon: switched off until you enable them in the admin panel
  { name: "Heritage Avenue Mega Billboard", kind: "billboard", locationName: "Heritage Avenue main crossing", city: "Pondy", image: img(IMG.heritage), ratePerDay: 900, description: "A landmark billboard at the heart of the old town, visible from three approach roads.", off: true },
  { name: "City Centre Digital Billboard", kind: "billboard", locationName: "City Centre flyover", city: "Chennai", image: img(IMG.chennaiRoad), ratePerDay: 1500, description: "A large digital screen above the busiest flyover in the city centre.", off: true },
  { name: "Seaside Expressway Billboard", kind: "billboard", locationName: "East Coast Road", city: "Pondy", image: img(IMG.marina), ratePerDay: 1100, description: "Faces fast-moving traffic on the East Coast Road, with a clear view for over a kilometre.", off: true },
  { name: "Old Town Crossroads Billboard", kind: "billboard", locationName: "Old Town crossroads", city: "Coimbatore", image: img(IMG.autoJam), ratePerDay: 800, description: "Four-way crossing with heavy retail footfall around the clock.", off: true },
];

const sizes = [
  { label: "3 x 6 ft", kind: "flex", widthFt: 3, heightFt: 6, ratePerDay: 20, printCost: 600 },
  { label: "4 x 8 ft", kind: "flex", widthFt: 4, heightFt: 8, ratePerDay: 35, printCost: 1100 },
  { label: "6 x 10 ft", kind: "flex", widthFt: 6, heightFt: 10, ratePerDay: 60, printCost: 2000 },
  { label: "10 x 20 ft", kind: "flex", widthFt: 10, heightFt: 20, ratePerDay: 120, printCost: 5500 },
  { label: "20 x 40 ft", kind: "flex", widthFt: 20, heightFt: 40, ratePerDay: 260, printCost: 17000 },
  { label: "Market Stall Frontage 12 x 4 ft", kind: "flex", widthFt: 12, heightFt: 4, ratePerDay: 50, printCost: 2400, place: "Market Road Auto Stand" },
  { label: "20 x 10 ft", kind: "billboard", widthFt: 20, heightFt: 10, ratePerDay: 250, printCost: 9000 },
  { label: "40 x 20 ft", kind: "billboard", widthFt: 40, heightFt: 20, ratePerDay: 400, printCost: 18000 },
  { label: "60 x 30 ft", kind: "billboard", widthFt: 60, heightFt: 30, ratePerDay: 700, printCost: 42000 },
  { label: "Digital LED 30 x 15 ft", kind: "billboard", widthFt: 30, heightFt: 15, ratePerDay: 900, printCost: 0 },
] as const;

const durations = [
  { label: "1 week", days: 7, discountPercent: 0 },
  { label: "15 days", days: 15, discountPercent: 5 },
  { label: "1 month", days: 30, discountPercent: 10 },
  { label: "2 months", days: 60, discountPercent: 15 },
  { label: "3 months", days: 90, discountPercent: 20 },
] as const;

const plans = [
  { name: "Standard", tagline: "Get your ad seen", price: 0, pricePerDay: 0, rank: 0, perks: ["Listed in search and categories", "Contact details on your ad", "Runs for your chosen time"] },
  { name: "Featured", tagline: "Stand out in listings", price: 0, pricePerDay: 40, rank: 1, perks: ["Promoted badge on your ad", "Shown above standard ads", "Included in the hot-deals ticker"] },
  { name: "Promoted", tagline: "More eyes, more enquiries", price: 299, pricePerDay: 120, rank: 2, perks: ["Everything in Featured", "Priority placement in your category", "Poster card in the Spotlight row"] },
  { name: "Top Spotlight", tagline: "The full cinematic treatment", price: 999, pricePerDay: 300, rank: 3, perks: ["Everything in Promoted", "Cinematic slot on the home page billboard", "First position in all listings"] },
] as const;

// ---- sample advertisers and campaigns --------------------------------------------------------

const owners = {
  demo: { name: "Demo Customer", email: "demo.customer@classinest.local", phone: "+919876500001" },
  meena: { name: "Meena Boutique", email: "meena.boutique@adwall.local", phone: "+919876500002" },
  kiran: { name: "Kiran Motors", email: "kiran.motors@adwall.local", phone: "+919876500003" },
  arun: { name: "Arun Fitness", email: "arun.fitness@adwall.local", phone: "+919876500004" },
} as const;

type Sample = {
  title: string;
  description: string;
  images: string[];
  cat: string;
  sub: RegExp;
  owner: keyof typeof owners;
  media: "site" | "flex" | "both" | "billboard";
  site?: string;
  flex?: string;
  size?: string;
  duration: string;
  plan: string;
  status: "live" | "approved" | "pending" | "rejected";
  daysAgo: number;
  priceType?: "fixed" | "contact" | "free";
  price?: number;
  rejectReason?: string;
  views: number;
  loc?: string;
};

const samples: Sample[] = [
  { title: "Flash Sale: Runner Shoes up to 40% off", description: "Weekend flash sale on running shoes and sportswear at Stride Sports. New stock, all sizes, exchange within 7 days. Visit the store or order by phone.", images: [img("1542291026-7eec264c27ff"), img("1441986300917-64674bd600d8")], cat: "items-for-sale", sub: /Clothing|Sports/i, owner: "meena", media: "both", site: "Home Page Spotlight", flex: "Beach Road Junction", size: "6 x 10 ft", duration: "1 month", plan: "Top Spotlight", status: "live", daysAgo: 3, priceType: "fixed", price: 1999, views: 312 },
  { title: "Brew & Beans Café: Buy 1 Get 1 Free every evening", description: "Fresh single-origin coffee, cold brews and baked treats. Buy one get one free on all hot drinks from 5 pm to 8 pm, every day this month.", images: [img("1495474472287-4d71bcdd2085"), img("1555396273-367ea4eb4db5")], cat: "services", sub: /Home Services|Cleaning|Event/i, owner: "demo", media: "flex", flex: "MG Road Signal", size: "4 x 8 ft", duration: "15 days", plan: "Promoted", status: "live", daysAgo: 2, priceType: "free", views: 188 },
  { title: "IronForge Gym: Join 3 months, get 1 month free", description: "Strength and cardio floor, certified trainers, steam room and free weekend classes. Admissions open now with a free fitness assessment on joining.", images: [img("1534438327276-14e5300c3a48")], cat: "services", sub: /Health/i, owner: "arun", media: "flex", flex: "Rue Dumas Heritage Wall", size: "10 x 20 ft", duration: "1 month", plan: "Top Spotlight", status: "live", daysAgo: 4, priceType: "contact", views: 421 },
  { title: "Midnight Edition Sedan: book a test drive today", description: "Experience the new Midnight Edition at Kiran Motors. Zero down payment offers, exchange bonus up to 60,000 and free first service. Limited stock.", images: [img("1503376780353-7e6692767b70")], cat: "vehicles", sub: /^Cars$/i, owner: "kiran", media: "flex", flex: "Marina Promenade Frontage", size: "20 x 40 ft", duration: "1 month", plan: "Promoted", status: "live", daysAgo: 5, priceType: "contact", views: 367 },
  { title: "Pearl Collection: festive jewellery sale", description: "Hand-picked pearl and gold-plated sets for the festive season. Making charges waived this week. Certified pieces with a lifetime exchange policy.", images: [img("1515562141207-7a88fb7ce338"), img("1492707892479-7bc8d5a4ee93")], cat: "items-for-sale", sub: /Jewel/i, owner: "meena", media: "site", site: "Category Page Banner", duration: "15 days", plan: "Featured", status: "live", daysAgo: 1, priceType: "fixed", price: 4999, views: 144 },
  { title: "Sea View Villas: 3 BHK homes, book now", description: "Gated community of 3 BHK villas minutes from the beach. Clubhouse, 24x7 security, and a pre-launch price for the first 20 bookings.", images: [img("1560518883-ce09059eeffa"), img("1494526585095-c41746248156")], cat: "real-estate", sub: /Homes For Sale|Houses/i, owner: "kiran", media: "both", site: "Home Page Spotlight", flex: "Beach Road Junction", size: "10 x 20 ft", duration: "2 months", plan: "Promoted", status: "live", daysAgo: 6, priceType: "contact", views: 502 },
  { title: "The Copper Table: fine dining and live music", description: "Multi-cuisine fine dining with a live acoustic set every Friday and Saturday. Family tables, private dining and a chef's tasting menu.", images: [img("1517248135467-4c7edcad34c4")], cat: "community", sub: /Event|General/i, owner: "demo", media: "site", site: "Search Results Top Slot", duration: "1 month", plan: "Featured", status: "live", daysAgo: 2, priceType: "contact", views: 97 },
  { title: "Autumn Collection: new boutique arrivals", description: "Fresh kurtas, sarees and western wear in this season's palette. Tailoring on the same day and free alterations on every purchase.", images: [img("1445205170230-053b83016050")], cat: "items-for-sale", sub: /Clothing/i, owner: "meena", media: "flex", flex: "Anna Salai Roadside Hoarding", size: "6 x 10 ft", duration: "15 days", plan: "Standard", status: "live", daysAgo: 3, priceType: "free", views: 76 },
  { title: "Wood-fired pizza at just ₹199", description: "Hand-stretched wood-fired pizzas, baked in 90 seconds. Order two and get a free dessert. Open till midnight on weekends.", images: [img("1513104890138-7c749659a591")], cat: "community", sub: /Event|General/i, owner: "demo", media: "site", site: "Search Results Top Slot", duration: "1 week", plan: "Standard", status: "live", daysAgo: 1, priceType: "fixed", price: 199, views: 63 },
  { title: "Mobile Mela: exchange offers on every smartphone", description: "Trade in your old phone and save big on the latest smartphones. No-cost EMI, free screen guard and a one-year extended warranty.", images: [img("1511707171634-5f897ff02aa9")], cat: "items-for-sale", sub: /Cell Phones|Electronics/i, owner: "kiran", media: "flex", flex: "Anna Salai Roadside Hoarding", size: "20 x 40 ft", duration: "2 months", plan: "Top Spotlight", status: "live", daysAgo: 8, priceType: "contact", views: 640 },
  { title: "Studio Beats: wireless headphones sale", description: "Studio-grade wireless headphones with 40-hour battery and active noise cancelling. Launch week price with a two-year warranty.", images: [img("1505740420928-5e560c06d30e"), img("1583394838336-acd977736f90")], cat: "items-for-sale", sub: /Electronics|Cell/i, owner: "demo", media: "both", site: "Category Page Banner", flex: "MG Road Signal", size: "3 x 6 ft", duration: "1 month", plan: "Featured", status: "live", daysAgo: 2, priceType: "fixed", price: 3499, views: 119 },
  { title: "Glow Studio: bridal and party makeup", description: "Professional makeup, hair styling and skincare packages for weddings and parties. Book a free trial session this month.", images: [img("1522335789203-aabd1fc54bc9")], cat: "services", sub: /Beauty/i, owner: "meena", media: "site", site: "Home Page Spotlight", duration: "15 days", plan: "Promoted", status: "live", daysAgo: 1, priceType: "contact", views: 205 },
  { title: "Hive Co-working: hot desks from ₹4,999 a month", description: "Fast internet, meeting rooms, unlimited coffee and a vibrant community of founders and freelancers. Book a free day pass.", images: [img("1556761175-5973dc0f32e7"), img("1593642632559-0c6d3fc62b89")], cat: "for-rent", sub: /Commercial|Shops|Rooms/i, owner: "arun", media: "flex", flex: "Market Road Auto Stand", size: "Market Stall Frontage 12 x 4 ft", duration: "1 month", plan: "Standard", status: "live", daysAgo: 7, priceType: "fixed", price: 4999, views: 58, loc: "coimbatore" },
  { title: "Sourdough Bakehouse: fresh bread every morning", description: "Slow-fermented sourdough, multigrain loaves and buttery croissants baked fresh at 6 am daily. Pre-order for pick-up.", images: [img("1509440159596-0249088772ff")], cat: "community", sub: /Event|General/i, owner: "demo", media: "site", site: "Category Page Banner", duration: "1 month", plan: "Standard", status: "live", daysAgo: 9, priceType: "free", views: 41 },
  { title: "Flow Yoga & Pilates: morning and evening batches", description: "Beginner friendly yoga, pilates and breathwork with certified instructors. First class free, monthly passes from ₹1,500.", images: [img("1571019613454-1cb2f99b2d8b")], cat: "services", sub: /Health/i, owner: "arun", media: "site", site: "Search Results Top Slot", duration: "15 days", plan: "Standard", status: "live", daysAgo: 4, priceType: "fixed", price: 1500, views: 52 },
  // awaiting payment: approved by admin, the advertiser can pay now
  { title: "Grand Opening: Urban Threads fashion store", description: "Grand opening offers on casual and formal wear for men and women. Flat 30% off on the first day and a free gift on purchases over 2,000.", images: [img("1472851294608-062f824d29cc"), img("1441986300917-64674bd600d8")], cat: "items-for-sale", sub: /Clothing/i, owner: "demo", media: "both", site: "Home Page Spotlight", flex: "MG Road Signal", size: "6 x 10 ft", duration: "1 month", plan: "Promoted", status: "approved", daysAgo: 1, priceType: "contact", views: 0 },
  { title: "Smart Watch Launch: exchange and save", description: "Launch offer on the new smart watch range with heart-rate, sleep and GPS tracking. Exchange any old watch and get an instant discount.", images: [img("1523275335684-37898b6baf30")], cat: "items-for-sale", sub: /Electronics|Jewel/i, owner: "demo", media: "flex", flex: "Market Road Auto Stand", size: "6 x 10 ft", duration: "15 days", plan: "Featured", status: "approved", daysAgo: 1, priceType: "fixed", price: 5999, views: 0, loc: "coimbatore" },
  // awaiting admin approval
  { title: "Roasted Beans: specialty coffee subscription", description: "Single-origin coffee roasted to order and delivered fresh every fortnight. First bag free on a three-month subscription.", images: [img("1559056199-641a0ac8b55e")], cat: "items-for-sale", sub: /Health|Misc|Food/i, owner: "demo", media: "site", site: "Category Page Banner", duration: "1 week", plan: "Standard", status: "pending", daysAgo: 0, priceType: "fixed", price: 599, views: 0 },
  { title: "Festival Sofa Mega Sale: up to 50% off", description: "Designer sofas, recliners and dining sets at festival prices. Free delivery and assembly within the city, easy EMIs available.", images: [img("1555041469-a586c61ea9bc")], cat: "items-for-sale", sub: /Furniture/i, owner: "kiran", media: "flex", flex: "Anna Salai Roadside Hoarding", size: "10 x 20 ft", duration: "1 month", plan: "Featured", status: "pending", daysAgo: 0, priceType: "contact", views: 0 },
  // rejected
  { title: "Miracle weight-loss tablets: 100% guaranteed results", description: "Lose 10 kg in 7 days with no exercise and no diet. Guaranteed results or your money back. Limited stock, order now.", images: [img("1556742049-0cfed4f6a45d")], cat: "services", sub: /Health/i, owner: "demo", media: "site", site: "Search Results Top Slot", duration: "1 week", plan: "Standard", status: "rejected", daysAgo: 2, priceType: "fixed", price: 999, views: 0, rejectReason: "Unverifiable health claims are not allowed. Please remove the guaranteed-results wording and resubmit." },
];

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local before seeding.");
  const bcryptModule = await import("bcryptjs");
  const bcrypt = "default" in bcryptModule ? bcryptModule.default : bcryptModule;
  const { dbConnect } = await import("../src/lib/db");
  const { User } = await import("../src/models/User");
  const { Category, SubCategory, Location, Counter } = await import("../src/models/Catalog");
  const { Ad } = await import("../src/models/Ad");
  const { AdPlace, FlexSize, AdDuration, PromotionPlan, Payment } = await import("../src/models/Advertising");
  const { computeQuote } = await import("../src/lib/pricing");
  await dbConnect();

  // masters
  const placeIds = new Map<string, string>();
  if (process.argv.includes("--reset")) {
    const titles = samples.map((item) => item.title);
    const old = await Ad.find({ title: { $in: titles } }).select("_id");
    const gone = await Payment.deleteMany({ ad: { $in: old.map((row) => row._id) } });
    await Ad.deleteMany({ _id: { $in: old.map((row) => row._id) } });
    await AdPlace.updateMany({ kind: "billboard" }, { $set: { isActive: false } }); // billboards: coming soon
    console.log(`Reset: removed ${old.length} sample ads and ${gone.deletedCount} payments`);
  }
  for (const [index, place] of places.entries()) {
    const slug = slugify(place.name);
    const { off, was, ...fields } = place;
    const existing = (await AdPlace.findOne({ slug })) || (was ? await AdPlace.findOne({ slug: slugify(was) }) : null);
    const saved = existing
      ? await AdPlace.findOneAndUpdate({ _id: existing._id }, { ...fields, slug, order: index }, { new: true })
      : await AdPlace.create({ ...fields, slug, order: index, isActive: !off });
    placeIds.set(place.name, String(saved!._id));
  }
  for (const [index, size] of sizes.entries()) {
    const place = "place" in size ? placeIds.get(size.place) || null : null;
    const { place: _ignored, ...rest } = size as typeof size & { place?: string };
    void _ignored;
    const was = size.label.startsWith("Market Stall") ? "Fuel Station Arch 12 x 4 ft" : size.label;
    const found = (await FlexSize.findOne({ label: size.label, kind: size.kind })) || (await FlexSize.findOne({ label: was, kind: size.kind }));
    if (found) await FlexSize.updateOne({ _id: found._id }, { ...rest, place, order: index });
    else await FlexSize.create({ ...rest, place, order: index, isActive: true });
  }
  for (const [index, duration] of durations.entries()) await AdDuration.findOneAndUpdate({ days: duration.days }, { ...duration, order: index, isActive: true }, { upsert: true });
  for (const [index, plan] of plans.entries()) await PromotionPlan.findOneAndUpdate({ slug: slugify(plan.name) }, { ...plan, perks: [...plan.perks], slug: slugify(plan.name), order: index, isActive: true }, { upsert: true });
  console.log(`Masters ready: ${places.length} spaces, ${sizes.length} sizes, ${durations.length} durations, ${plans.length} plans`);

  // masters in the shape the pricing code expects
  const [placeDocs, sizeDocs, durationDocs, planDocs] = await Promise.all([AdPlace.find({ isActive: true }).lean(), FlexSize.find({ isActive: true }).lean(), AdDuration.find({ isActive: true }).lean(), PromotionPlan.find({ isActive: true }).lean()]);
  const masters = {
    places: placeDocs.map((row) => ({ id: String(row._id), name: row.name, slug: row.slug, kind: row.kind, locationName: row.locationName || "", city: row.city || "", image: row.image || "", description: row.description || "", ratePerDay: row.ratePerDay || 0 })),
    sizes: sizeDocs.map((row) => ({ id: String(row._id), label: row.label, kind: row.kind, widthFt: row.widthFt || 0, heightFt: row.heightFt || 0, ratePerDay: row.ratePerDay || 0, printCost: row.printCost || 0, place: row.place ? String(row.place) : null })),
    durations: durationDocs.map((row) => ({ id: String(row._id), label: row.label, days: row.days, discountPercent: row.discountPercent || 0 })),
    plans: planDocs.map((row) => ({ id: String(row._id), name: row.name, slug: row.slug, tagline: row.tagline || "", price: row.price || 0, pricePerDay: row.pricePerDay || 0, rank: row.rank || 0, perks: row.perks || [] })),
  };

  // advertisers
  const userIds = new Map<string, string>();
  for (const [key, owner] of Object.entries(owners)) {
    let user = await User.findOne({ email: owner.email });
    if (!user) {
      user = await User.create({ name: owner.name, email: owner.email, phone: owner.phone, passwordHash: await bcrypt.hash("Demo1234!", 10), role: "customer", status: "active", emailVerified: true });
      console.log(`Created advertiser ${owner.email} (password Demo1234!)`);
    }
    if (!user.emailVerified) await User.updateOne({ _id: user._id }, { $set: { emailVerified: true } }); // demo accounts can post straight away
    userIds.set(key, String(user._id));
  }

  const fallbackLocation = await Location.findOne({ isActive: true });
  let created = 0;
  for (const sample of samples) {
    const userId = userIds.get(sample.owner);
    if (!userId) continue;
    if (await Ad.findOne({ user: userId, title: sample.title })) continue;
    const category = await Category.findOne({ slug: sample.cat });
    if (!category) continue;
    const subs = await SubCategory.find({ category: category._id }).sort({ order: 1 });
    const sub = subs.find((item) => sample.sub.test(item.name)) || subs[0];
    if (!sub) continue;
    const place = masters.places.find((item) => item.name === (sample.flex || sample.site));
    const cityName = sample.flex ? masters.places.find((item) => item.name === sample.flex)?.city || "Pondy" : "Pondy";
    const location = (await Location.findOne({ slug: sample.loc || slugify(cityName) })) || (await Location.findOne({ slug: "pondy" })) || fallbackLocation;
    if (!location) continue;

    const quote = computeQuote(
      {
        mediaType: sample.media,
        sitePlaceId: sample.site ? masters.places.find((item) => item.name === sample.site)?.id : undefined,
        flexPlaceId: sample.flex ? masters.places.find((item) => item.name === sample.flex)?.id : undefined,
        flexSizeId: sample.size ? masters.sizes.find((item) => item.label === sample.size)?.id : undefined,
        durationId: masters.durations.find((item) => item.label === sample.duration)?.id,
        promotionId: masters.plans.find((item) => item.name === sample.plan)?.id,
      },
      masters,
    );
    if (!quote.ok) {
      console.warn(`Skipped "${sample.title}": ${quote.error}`);
      continue;
    }
    void place;
    const counter = await Counter.findOneAndUpdate({ key: "ad" }, { $inc: { seq: 1 } }, { new: true, upsert: true, setDefaultsOnInsert: true });
    const adNumber = counter.seq;
    const createdAt = new Date(Date.now() - sample.daysAgo * 86400000 - 3600000);
    const live = sample.status === "live";
    const startsAt = new Date(createdAt.getTime() + 86400000);
    const owner = owners[sample.owner];
    const ad = await Ad.create({
      user: userId,
      category: category._id,
      subCategory: sub._id,
      location: location._id,
      title: sample.title,
      slug: `${slugify(sample.title)}-${adNumber}`,
      description: sample.description,
      price: sample.price || 0,
      priceType: sample.priceType || "contact",
      images: sample.images.map((url) => ({ url, publicId: "" })),
      contactName: owner.name,
      contactEmail: owner.email,
      contactPhone: owner.phone,
      showPhone: true,
      city: location.city,
      zip: location.zip || "",
      status: sample.status,
      rejectReason: sample.rejectReason || "",
      durationDays: quote.days,
      expiresAt: live ? new Date(startsAt.getTime() + quote.days * 86400000) : undefined,
      views: sample.views,
      isPrivateSeller: false,
      isFeatured: live && quote.promoRank >= 1,
      promoRank: quote.promoRank,
      adNumber,
      createdAt,
      campaign: {
        mediaType: sample.media,
        sitePlace: sample.site ? placeIds.get(sample.site) : null,
        flexPlace: sample.flex ? placeIds.get(sample.flex) : null,
        flexSize: sample.size ? masters.sizes.find((item) => item.label === sample.size)?.id : null,
        duration: masters.durations.find((item) => item.label === sample.duration)?.id,
        promotion: masters.plans.find((item) => item.name === sample.plan)?.id,
        total: quote.total,
        lines: quote.lines,
        snapshot: quote.snapshot,
        paymentStatus: live ? (quote.total === 0 ? "free" : "paid") : "unpaid",
        startsAt: live ? startsAt : undefined,
      },
    });
    if (live && quote.total > 0) {
      const payment = await Payment.create({
        ad: ad._id,
        user: userId,
        invoiceNo: `INV-${adNumber}-SAMPLE`,
        amount: quote.total,
        method: adNumber % 3 === 0 ? "upi" : "card",
        status: "paid",
        reference: `SAMPLE-${adNumber}`,
        last4: adNumber % 3 === 0 ? "" : "4242",
        payerName: owner.name,
        lines: quote.lines,
        adTitle: sample.title,
        paidAt: startsAt,
        createdAt: startsAt,
      });
      await Ad.updateOne({ _id: ad._id }, { $set: { "campaign.payment": payment._id } });
    }
    created += 1;
  }
  console.log(`Sample campaigns added: ${created} (existing ones were left untouched)`);
  console.log("Advertising seed complete");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
