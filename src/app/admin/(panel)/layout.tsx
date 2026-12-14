import { AdminShell } from "@/components/admin/shell";

// No server data here, so this layout and its pages are static and navigate instantly. The middleware still guards every /admin route.
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
