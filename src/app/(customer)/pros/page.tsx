import type { Metadata } from "next";
import Link from "next/link";
import { Crosshair, MousePointerClick, PhoneCall, Search, UserPlus } from "lucide-react";
import { PageHero } from "@/components/customer/page-hero";
import { Reveal } from "@/components/customer/reveal";
import { ProsDirectory, type Pro } from "@/components/customer/pros-directory";
import { listPros, proTradeCounts } from "@/lib/services/pros";
import { TRADES } from "@/lib/trades";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Local Pros: plumbers, electricians and more near you", description: "Find plumbers, electricians, carpenters, painters, mechanics and other skilled people near you, and call them directly. Are you one? List yourself free." };

const FIND = [
  { icon: Search, title: "Choose the work", text: "Pick plumber, electrician, carpenter or any other trade." },
  { icon: Crosshair, title: "See who is near", text: "Tap Find near me and the closest people show first." },
  { icon: PhoneCall, title: "Call or WhatsApp", text: "Talk to them directly. No middleman, no booking fee." },
];
const JOIN = [
  { icon: UserPlus, title: "List yourself free", text: "Add your trade, years of experience, area and phone number." },
  { icon: MousePointerClick, title: "We check it", text: "Our team approves your listing so customers can trust it." },
  { icon: PhoneCall, title: "Get calls", text: "People near you find you and call or WhatsApp you directly." },
];

export default async function ProsPage({ searchParams }: { searchParams: Promise<{ trade?: string }> }) {
  const { trade } = await searchParams;
  const initialTrade = TRADES.some((item) => item.slug === trade) ? trade : "";
  const [{ items }, counts] = await Promise.all([listPros({ trade: initialTrade }), proTradeCounts()]);
  return (
    <>
      <PageHero eyebrow="Local Pros" title="Find skilled people near you" subtitle="Plumbers, electricians, carpenters, mechanics and more. See who is nearby and call them directly." crumbs={[{ label: "Home", href: "/" }, { label: "Local Pros" }]} />
      <div className="mx-auto space-y-8 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 py-4 sm:py-5">
        <ProsDirectory initial={items as unknown as Pro[]} counts={counts} initialTrade={initialTrade} />

        <section>
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Need someone?</p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">How to find a pro</h2>
          </Reveal>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {FIND.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.08}>
                <div className="h-full rounded-3xl border bg-card p-5 shadow-soft">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><step.icon className="h-5 w-5" /></span>
                  <p className="mt-3 font-display text-lg font-bold">{index + 1}. {step.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-glow sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Are you a plumber, electrician or other skilled worker?</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">List yourself free and get calls from people nearby</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {JOIN.map((step, index) => (
              <div key={step.title} className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/25"><step.icon className="h-5 w-5" /></span>
                <p className="mt-2 font-display font-bold">{index + 1}. {step.title}</p>
                <p className="mt-1 text-sm text-white/85">{step.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm font-semibold text-white/90">Choose your trade to start:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRADES.map((trade) => (
              <Link key={trade.slug} href={`/post?trade=${trade.slug}`} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-indigo-700 transition hover:scale-105">{trade.name}</Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
