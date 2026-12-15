import type { Metadata } from "next";
import { PageHero } from "@/components/customer/page-hero";
import { loadContent } from "@/lib/services/listings";

const fallbacks: Record<string, { title: string; body: string }> = {
  about: { title: "About Town Port", body: "Town Port is a local classifieds marketplace. People post free ads, buyers contact sellers without seeing a private email address, and moderators review new listings before they go live." },
  safety: { title: "Safety and fraud tips", body: "Meet in a public place. Inspect the item before you pay. Avoid wire transfers, gift cards, and cryptocurrency for in-person deals. If a price looks unreal, it probably is. Report the ad and stop replying." },
  terms: { title: "Terms of use", body: "You must provide accurate listings, keep your login private, and follow local laws. We may reject or remove ads, block accounts, and keep audit records of admin actions. Posting an ad does not create a contract with Town Port." },
  privacy: { title: "Privacy", body: "We store your account, ads, messages, and security logs so the marketplace can function. Seller emails are hidden on public pages and used only to relay contact. Do not send passwords or payment details through an ad." },
};

export async function Editorial({ slug }: { slug: string }) {
  const fallback = fallbacks[slug];
  let title = fallback.title;
  let body = fallback.body;
  try {
    const content = await loadContent(slug);
    const page = content.page as { title?: string; content?: string } | null;
    if (page?.title) title = page.title;
    if (page?.content) body = page.content;
  } catch {
    /* database optional until seeded */
  }
  return (
    <div>
      <PageHero eyebrow="Town Port" title={title} crumbs={[{ label: "Home", href: "/" }, { label: title }]} />
      <article className="mx-auto max-w-3xl px-4 pb-14">
        <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-9">
          <p className="whitespace-pre-wrap text-base leading-8 text-foreground/80">{body}</p>
        </div>
      </article>
    </div>
  );
}

export function editorialMetadata(slug: string): Metadata {
  return { title: fallbacks[slug].title, alternates: { canonical: `/${slug}` } };
}
