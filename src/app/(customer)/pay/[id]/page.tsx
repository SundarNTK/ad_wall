import type { Metadata } from "next";
import { PayPanel } from "@/components/customer/pay-panel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pay and publish", robots: { index: false } };

export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PayPanel id={id} />;
}
