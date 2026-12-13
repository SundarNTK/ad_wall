import type { Metadata } from "next";
import { PageHero } from "@/components/customer/page-hero";
import { ContactForm } from "@/components/customer/contact-form";
export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function ContactPage() {
  return (
    <div>
      <PageHero eyebrow="Get in touch" title="Contact" subtitle="Questions about your account or a listing can come through here." crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <div className="mx-auto max-w-xl px-4 pb-12"><div className="neon-border rounded-3xl bg-card p-5 shadow-soft sm:p-7"><ContactForm /></div></div>
    </div>
  );
}
