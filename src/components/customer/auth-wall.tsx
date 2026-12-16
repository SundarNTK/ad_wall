"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Bike, Home, Megaphone, ShieldCheck, Wrench } from "lucide-react";

/** Pastes a poster onto the wall: it drops in slightly crooked and settles. */
function Poster({ tilt, order, className, children }: { tilt: number; order: number; className: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 1.18, y: -26, rotate: tilt * 3 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: tilt }}
      transition={{ type: "spring", stiffness: 260, damping: 19, delay: 0.15 + order * 0.16 }}
      className={`relative shadow-[0_18px_30px_-14px_rgba(5,10,35,0.7)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** A strip of sticky tape holding a poster corner. */
const Tape = ({ className }: { className: string }) => <span aria-hidden className={`absolute h-5 w-16 bg-white/45 backdrop-blur-[1px] ${className}`} />;

const TABS = [
  ["plumber", "Plumber"],
  ["electrician", "Electrician"],
  ["painter", "Painter"],
  ["carpenter", "Carpenter"],
  ["driver", "Driver"],
  ["cook-catering", "Cook"],
] as const;

/** Customer side: the town wall, pasted with the kind of notices the site carries. */
export function TownWall() {
  return (
    <div className="relative flex h-full flex-col justify-center gap-7 px-8 py-10 xl:px-14">
      <div>
        <h2 className="max-w-md font-display text-3xl font-extrabold leading-[1.15] text-white xl:text-[2.6rem]">Put your ad up. Find a pair of hands nearby.</h2>
        <p className="mt-3 max-w-md text-sm text-blue-100 xl:text-base">Rooms, bikes, jobs and skilled people from your own town, all on one wall.</p>
      </div>

      <div className="grid max-w-xl grid-cols-2 gap-5">
        <Poster tilt={-3} order={0} className="bg-[#FFC531] p-4 text-[#14245C]">
          <Tape className="-left-4 -top-2 -rotate-45" />
          <p className="flex items-center justify-between text-3xl font-black leading-none">To let <Home className="h-7 w-7" strokeWidth={2.2} /></p>
          <p className="mt-2 text-sm font-bold">2 rooms with parking, Lawspet</p>
          <p className="mt-1 text-lg font-black">₹8,500 a month</p>
        </Poster>

        <Poster tilt={2.5} order={1} className="bg-white p-4 text-[#14245C]">
          <Tape className="-right-4 -top-2 rotate-45" />
          <p className="flex items-center justify-between text-3xl font-black leading-none text-[#E8620C]">Sale <Bike className="h-7 w-7" strokeWidth={2.2} /></p>
          <p className="mt-2 text-sm font-bold">Scooter, single owner, good mileage</p>
          <p className="mt-1 text-lg font-black">₹32,000</p>
        </Poster>

        <Poster tilt={-1} order={2} className="col-span-2 bg-[#FDFDFB] text-[#14245C]">
          <Tape className="left-1/2 -top-2.5 -translate-x-1/2" />
          <div className="flex items-center gap-3 px-5 pb-3 pt-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#14245C] text-white"><Wrench className="h-5 w-5" /></span>
            <div>
              <p className="text-xl font-black leading-tight xl:text-2xl">Need work done at home?</p>
              <p className="text-sm font-medium text-slate-600">Tear off a tab to see who is nearby.</p>
            </div>
          </div>
          <div className="grid grid-cols-6 border-t-2 border-dashed border-slate-300">
            {TABS.map(([slug, name]) => (
              <Link key={slug} href={`/pros?trade=${slug}`} aria-label={`Find a ${name.toLowerCase()} nearby`} className="group flex h-28 origin-top items-center justify-center border-r border-dashed border-slate-300 bg-[#FDFDFB] transition duration-300 last:border-r-0 hover:translate-y-2 hover:rotate-3 hover:bg-[#F7791E] hover:text-white hover:shadow-xl focus-visible:translate-y-2">
                <span className="rotate-180 text-[13px] font-extrabold [writing-mode:vertical-rl]">{name}</span>
              </Link>
            ))}
          </div>
        </Poster>
      </div>
    </div>
  );
}

const QUEUE = [
  { icon: Megaphone, title: "Bakery opening offer", meta: "Ad waiting for review", stamp: "Approved", tone: "border-emerald-600 text-emerald-600", tilt: -2.5 },
  { icon: Wrench, title: "Electrician, Muthialpet", meta: "Local pro listing", stamp: "Verified", tone: "border-blue-600 text-blue-600", tilt: 2 },
  { icon: ShieldCheck, title: "Too good to be true", meta: "Reported by 3 people", stamp: "Removed", tone: "border-rose-600 text-rose-600", tilt: -1.5 },
];

/** Admin side: the approval desk, where each notice gets its stamp. */
export function ReviewDesk() {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-full flex-col justify-center gap-7 px-8 py-10 xl:px-14">
      <div>
        <h2 className="max-w-md font-display text-3xl font-extrabold leading-[1.15] text-white xl:text-[2.6rem]">Keep the town&rsquo;s wall clean.</h2>
        <p className="mt-3 max-w-md text-sm text-emerald-100 xl:text-base">Approve ads, check local pros and clear reports from one place.</p>
      </div>
      <div className="max-w-md space-y-4">
        {QUEUE.map((item, index) => (
          <Poster key={item.title} tilt={item.tilt} order={index} className="flex items-center gap-3 bg-white p-4 text-slate-900">
            <span className="grid h-11 w-11 shrink-0 place-items-center bg-slate-100"><item.icon className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-extrabold">{item.title}</p>
              <p className="text-sm text-slate-500">{item.meta}</p>
            </div>
            <motion.span
              initial={reduce ? false : { opacity: 0, scale: 2.6, rotate: -28 }}
              animate={{ opacity: 1, scale: 1, rotate: -9 }}
              transition={{ type: "spring", stiffness: 420, damping: 17, delay: 0.9 + index * 0.45 }}
              className={`flex shrink-0 items-center gap-1 border-[3px] px-2 py-1 text-sm font-black ${item.tone}`}
            >
              <BadgeCheck className="h-4 w-4" /> {item.stamp}
            </motion.span>
          </Poster>
        ))}
      </div>
    </div>
  );
}
