/**
 * Adds the "Local Pros" category (plumber, electrician, ...) and a handful of sample service people around Pondicherry.
 * Additive and safe to rerun: it only creates or refreshes what it owns and never deletes ads, users or locations.
 *
 *   npx tsx scripts/seed-pros.ts
 */
import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { TRADES, PROS_CATEGORY, AVAILABILITY, CHARGES } from "../src/lib/trades";

config({ path: ".env.local" });
config();

const slugify = (input: string) => input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const FIELDS = [
  { key: "experience", label: "Experience (years)", type: "number", options: [], required: true, filterable: true },
  { key: "service_area", label: "Areas you serve", type: "text", options: [], required: true, filterable: false },
  { key: "availability", label: "Availability", type: "select", options: AVAILABILITY, required: true, filterable: true },
  { key: "skills", label: "What you do (comma separated)", type: "text", options: [], required: false, filterable: false },
  { key: "languages", label: "Languages you speak", type: "text", options: [], required: false, filterable: false },
  { key: "charges", label: "How you charge", type: "select", options: CHARGES, required: true, filterable: true },
];

// Areas around Pondicherry with approximate coordinates, so "near me" sorting works for the samples.
const AREAS: Record<string, [number, number]> = {
  Lawspet: [11.9667, 79.8], Muthialpet: [11.934, 79.833], Reddiarpalayam: [11.956, 79.819], Ariyankuppam: [11.9, 79.82], Villianur: [11.91, 79.75], Mudaliarpet: [11.915, 79.81], Kalapet: [12.01, 79.85], "White Town": [11.934, 79.836],
};

const PROS: { trade: string; name: string; person: string; phone: string; area: string; years: number; avail: string; charges: string; price: number; about: string; photo: string; skills: string; languages: string }[] = [
  { trade: "plumber", name: "Murugan Plumbing Works", person: "Murugan", phone: "+919876510001", area: "Lawspet", years: 12, avail: "Available now", charges: "Per visit", price: 300, about: "Leak repair, tap and flush fitting, motor and tank connections, bathroom pipe work. Quick response across Pondicherry.", photo: "https://randomuser.me/api/portraits/men/32.jpg", skills: "Leak repair, Tap & flush fitting, Motor connection, Bathroom pipes", languages: "Tamil, English" },
  { trade: "plumber", name: "Selvam Pipe & Fittings", person: "Selvam", phone: "+919876510002", area: "Mudaliarpet", years: 7, avail: "Same day", charges: "Quote after inspection", price: 0, about: "New bathroom and kitchen plumbing, water tank and borewell pipe lines, drain cleaning.", photo: "https://randomuser.me/api/portraits/men/45.jpg", skills: "Kitchen plumbing, Water tank lines, Borewell pipes, Drain cleaning", languages: "Tamil, Telugu" },
  { trade: "electrician", name: "Karthik Electricals", person: "Karthik", phone: "+919876510003", area: "Reddiarpalayam", years: 9, avail: "Available now", charges: "Per visit", price: 350, about: "House wiring, fan and light fitting, MCB and switchboard repair, inverter connections.", photo: "https://randomuser.me/api/portraits/men/52.jpg", skills: "House wiring, Fan & light fitting, MCB repair, Inverter setup", languages: "Tamil, English" },
  { trade: "electrician", name: "Ravi Wiring & Repairs", person: "Ravi", phone: "+919876510004", area: "Muthialpet", years: 15, avail: "Weekdays only", charges: "Per day", price: 900, about: "Full home and shop wiring, earthing, power failures and short-circuit faults sorted.", photo: "https://randomuser.me/api/portraits/men/61.jpg", skills: "Shop wiring, Earthing, Short-circuit faults, Meter boards", languages: "Tamil, Hindi" },
  { trade: "carpenter", name: "Anbu Wood Works", person: "Anbu", phone: "+919876510005", area: "Villianur", years: 14, avail: "By appointment", charges: "Quote after inspection", price: 0, about: "Wardrobes, modular kitchen, doors and windows, furniture polish and repair.", photo: "https://randomuser.me/api/portraits/men/67.jpg", skills: "Wardrobes, Modular kitchen, Doors & windows, Furniture polish", languages: "Tamil" },
  { trade: "painter", name: "Senthil Painters", person: "Senthil", phone: "+919876510006", area: "Ariyankuppam", years: 11, avail: "Weekends only", charges: "Per day", price: 800, about: "Interior and exterior painting, putty and texture work, waterproofing coat.", photo: "https://randomuser.me/api/portraits/men/71.jpg", skills: "Interior painting, Exterior painting, Texture work, Waterproofing", languages: "Tamil, English" },
  { trade: "ac-appliance-repair", name: "CoolFix AC & Appliance Service", person: "Imran", phone: "+919876510007", area: "White Town", years: 8, avail: "Same day", charges: "Per visit", price: 450, about: "AC service and gas filling, fridge, washing machine and TV repair at your home.", photo: "https://randomuser.me/api/portraits/men/75.jpg", skills: "AC service, Gas filling, Fridge repair, Washing machine, TV repair", languages: "Tamil, Urdu, English" },
  { trade: "mechanic", name: "Bala Bike & Car Garage", person: "Bala", phone: "+919876510008", area: "Kalapet", years: 13, avail: "Available now", charges: "Per visit", price: 250, about: "Two-wheeler and car service, breakdown help, battery and brake work.", photo: "https://randomuser.me/api/portraits/men/81.jpg", skills: "Bike service, Car service, Battery & brakes, Breakdown help", languages: "Tamil, English" },
  { trade: "mason", name: "Kumar Construction Works", person: "Kumar", phone: "+919876510009", area: "Lawspet", years: 18, avail: "By appointment", charges: "Per day", price: 1100, about: "Brick work, plastering, tile and flooring, small extensions and repairs.", photo: "https://randomuser.me/api/portraits/men/85.jpg", skills: "Brick work, Plastering, Tiles & flooring, Small extensions", languages: "Tamil" },
  { trade: "driver", name: "Rajesh Drivers", person: "Rajesh", phone: "+919876510010", area: "Muthialpet", years: 10, avail: "Available now", charges: "Per day", price: 900, about: "Experienced car driver for daily use, airport trips and outstation. Clean driving record.", photo: "https://randomuser.me/api/portraits/men/18.jpg", skills: "Daily driving, Airport trips, Outstation, Wedding cars", languages: "Tamil, English, Hindi" },
  { trade: "cook-catering", name: "Lakshmi Home Catering", person: "Lakshmi", phone: "+919876510011", area: "Reddiarpalayam", years: 6, avail: "By appointment", charges: "Quote after inspection", price: 0, about: "Home cooking for functions and parties, South Indian meals and tiffin for up to 150 guests.", photo: "https://randomuser.me/api/portraits/women/65.jpg", skills: "Function catering, South Indian meals, Tiffin service, Party snacks", languages: "Tamil, English" },
  { trade: "home-cleaner", name: "SparkleHome Cleaning", person: "Priya", phone: "+919876510012", area: "Mudaliarpet", years: 5, avail: "Same day", charges: "Per visit", price: 700, about: "Deep home cleaning, bathroom and kitchen scrub, sofa and carpet cleaning with proper equipment.", photo: "https://randomuser.me/api/portraits/women/44.jpg", skills: "Deep cleaning, Bathroom scrub, Kitchen cleaning, Sofa & carpet", languages: "Tamil, English" },
];

async function main() {
  const { dbConnect } = await import("../src/lib/db");
  const { Category, SubCategory, Location, Counter } = await import("../src/models/Catalog");
  const { Ad } = await import("../src/models/Ad");
  const { User } = await import("../src/models/User");
  await dbConnect();

  const last = await Category.findOne().sort({ order: -1 }).select("order").lean();
  const category = await Category.findOneAndUpdate({ slug: PROS_CATEGORY }, { $set: { name: "Local Pros", icon: "Wrench", isActive: true }, $setOnInsert: { order: (last?.order ?? 0) + 1 } }, { upsert: true, new: true });
  const subs = new Map<string, string>();
  for (const [index, trade] of TRADES.entries()) {
    const sub = await SubCategory.findOneAndUpdate({ category: category._id, slug: trade.slug }, { $set: { name: trade.name, order: index, isActive: true, fields: FIELDS } }, { upsert: true, new: true });
    subs.set(trade.slug, String(sub._id));
  }
  console.log(`Local Pros category ready with ${TRADES.length} trades`);

  const location = (await Location.findOne({ slug: "pondy", isActive: true })) || (await Location.findOne({ isActive: true }));
  if (!location) { console.log("No location found, skipping samples"); process.exit(0); }

  let created = 0;
  for (const pro of PROS) {
    const email = `${slugify(pro.person)}.pro@adwall.local`;
    let user = await User.findOne({ email });
    if (!user) user = await User.create({ name: pro.person, email, phone: pro.phone, passwordHash: await bcrypt.hash("Demo1234!", 10), role: "customer", status: "active", emailVerified: true });
    const trade = TRADES.find((item) => item.slug === pro.trade)!;
    const found = await Ad.findOne({ user: user._id, title: `${trade.name} in ${pro.area}: ${pro.name}` });
    if (found) {
      // rerun: refresh the photo and the extra details on pros created earlier
      await Ad.updateOne({ _id: found._id }, { $set: { images: [{ url: pro.photo, publicId: "" }], "attributes.skills": pro.skills, "attributes.languages": pro.languages } });
      continue;
    }
    const counter = await Counter.findOneAndUpdate({ key: "ad" }, { $inc: { seq: 1 } }, { new: true, upsert: true, setDefaultsOnInsert: true });
    const [lat, lng] = AREAS[pro.area] || [11.9416, 79.8083];
    await Ad.create({
      user: user._id,
      category: category._id,
      subCategory: subs.get(pro.trade),
      location: location._id,
      title: `${trade.name} in ${pro.area}: ${pro.name}`,
      slug: `${slugify(pro.name)}-${counter.seq}`,
      description: pro.about,
      price: pro.price,
      priceType: pro.price ? "fixed" : "contact",
      attributes: { experience: pro.years, service_area: `${pro.area} and nearby areas`, availability: pro.avail, charges: pro.charges, skills: pro.skills, languages: pro.languages },
      images: [{ url: pro.photo, publicId: "" }],
      contactName: pro.person,
      contactEmail: email,
      contactPhone: pro.phone,
      showPhone: true,
      city: location.city,
      zip: location.zip || "",
      lat: lat + (Math.random() - 0.5) * 0.004,
      lng: lng + (Math.random() - 0.5) * 0.004,
      status: "live",
      durationDays: 180,
      expiresAt: new Date(Date.now() + 180 * 86400000),
      views: 20 + Math.floor(Math.random() * 200),
      isPrivateSeller: true,
      adNumber: counter.seq,
    });
    created += 1;
  }
  console.log(`Sample pros created: ${created}`);

  // sample ratings and messages from other people, so the review feature has something to show
  const { Review } = await import("../src/models/Review");
  const raters = await User.find({ email: { $in: ["demo.customer@classinest.local", "meena.boutique@adwall.local", "kiran.motors@adwall.local", "arun.fitness@adwall.local"] } }).select("name").lean();
  const notes: [number, string][] = [
    [5, "Came on time and finished the work neatly. Very reasonable charges. Will call again."],
    [5, "Excellent work, explained the problem clearly and fixed it the same day."],
    [4, "Good service and polite. Took a little longer than promised but the result is great."],
    [5, "Honest person. Told me what was really needed instead of upselling."],
    [4, "Quick response on WhatsApp and fair price. Recommended."],
    [3, "Work was fine but arrived late. Okay for the price."],
    [5, "Very experienced, cleaned up after the work too. Thank you!"],
    [4, "Reliable and skilled. Second time using, again happy."],
  ];
  const proAds = await Ad.find({ category: category._id, status: "live" }).select("_id").lean();
  let rated = 0;
  for (const [adIndex, ad] of proAds.entries()) {
    if (await Review.exists({ ad: ad._id })) continue;
    const count = 2 + (adIndex % 3);
    for (let i = 0; i < Math.min(count, raters.length); i += 1) {
      const [rating, comment] = notes[(adIndex * 3 + i) % notes.length];
      await Review.create({ ad: ad._id, user: raters[i]._id, reviewerName: raters[i].name, rating, comment, createdAt: new Date(Date.now() - (i + adIndex) * 86400000 * 2) });
      rated += 1;
    }
    const all = await Review.find({ ad: ad._id, status: "visible" }).select("rating").lean();
    await Ad.updateOne({ _id: ad._id }, { $set: { ratingAvg: Math.round((all.reduce((sum, row) => sum + row.rating, 0) / all.length) * 10) / 10, ratingCount: all.length } });
  }
  console.log(`Sample reviews created: ${rated}`);
  process.exit(0);
}
main().catch((error) => { console.error(error); process.exit(1); });
