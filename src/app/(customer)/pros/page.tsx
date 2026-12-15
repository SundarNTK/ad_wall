import type { Metadata } from "next";
import Link from "next/link";
import { Crosshair, MousePointerClick, PhoneCall, Search, UserPlus, Wrench } from "lucide-react";
import { PageHero } from "@/components/customer/page-hero";
import { Reveal } from "@/components/customer/reveal";
import { ProsDirectory, type Pro } from "@/components/customer/pros-directory";
import { listPros, proTradeCounts } from "@/lib/services/pros";
import { TRADES } from "@/lib/trades";
import { TRADE_ICONS } from "@/components/customer/trade-icons";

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

        <section className="relative isolate overflow-hidden rounded-[2rem] border bg-gradient-to-br from-pink-50 via-card to-orange-50 p-5 shadow-soft dark:from-pink-500/10 dark:to-orange-500/10 sm:p-8">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 animate-drift rounded-full bg-pink-300/30 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-64 w-64 animate-drift rounded-full bg-orange-200/40 blur-3xl [animation-delay:-6s]" />
          <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-pink-600 dark:text-pink-300">Skilled worker?</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-4xl">List yourself <span className="text-gradient">free</span> and get calls from people nearby</h2>
              <ol className="mt-6 space-y-4">
                {JOIN.map((step, index) => (
                  <li key={step.title} className="relative flex gap-3.5">
                    {index < JOIN.length - 1 && <span aria-hidden className="absolute left-[19px] top-10 h-[calc(100%-1.25rem)] w-px border-l-2 border-dashed border-pink-300/70" />}
                    <span className="bg-aurora relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-md"><step.icon className="h-[18px] w-[18px]" /></span>
                    <div>
                      <p className="font-display font-bold">{step.title}</p>
                      <p className="text-sm text-muted-foreground">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/post?trade=plumber" className="bg-sunrise mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 active:scale-95">
                <UserPlus className="h-4 w-4" /> List yourself free
              </Link>
            </div>

            <div>
              <p className="mb-3 text-sm font-bold">Choose your trade to start</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {TRADES.map((trade) => {
                  const Ico = TRADE_ICONS[trade.icon] || Wrench;
                  return (
                    <Link key={trade.slug} href={`/post?trade=${trade.slug}`} className="group relative flex items-center gap-2.5 overflow-hidden rounded-2xl border bg-card/90 p-2 pr-3 text-[13px] font-semibold shadow-sm transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lg">
                      <span aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${trade.color} opacity-0 transition duration-300 group-hover:opacity-15`} />
                      <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${trade.color} text-white shadow-md transition duration-300 group-hover:rotate-6 group-hover:scale-110`}><Ico strokeWidth={1.8} className="h-[18px] w-[18px]" /></span>
                      <span className="relative leading-tight">{trade.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
