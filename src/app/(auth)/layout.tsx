export const dynamic = "force-dynamic";

/** Sign-in screens stand alone: no site header, footer or tab bar. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen">{children}</div>;
}
