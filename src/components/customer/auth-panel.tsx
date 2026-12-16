"use client";

import { ReviewDesk, TownWall } from "@/components/customer/auth-wall";
import { BrandLogo } from "@/components/shared/brand-logo";
import { WelcomeOverlay } from "@/components/customer/welcome-overlay";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, LogIn, UserPlus, Mail, Phone, UserRound } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { z } from "zod";
import { api } from "@/lib/client";
import { forgotSchema, loginSchema, passwordScore, registerSchema, resetSchema } from "@/lib/validators/auth";

const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm font-medium text-rose-600 dark:text-rose-300">{message}</p>;
}

function AuthForm({
  mode,
  portal,
  next,
  token,
  onSwitch,
}: {
  mode: "login" | "register" | "forgot" | "reset";
  portal: "customer" | "admin";
  next?: string;
  token?: string;
  onSwitch?: (tab: "login" | "register") => void;
}) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [welcome, setWelcome] = useState<{ name: string } | null>(null);
  const base = portal === "admin" ? "/api/admin/auth" : "/api/auth";
  const home = portal === "admin" ? "/admin" : next || "/";
  const schema = mode === "register" ? registerSchema : mode === "forgot" ? forgotSchema : mode === "reset" ? resetSchema : loginSchema;
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: (mode === "reset" ? { token, password: "", confirmPassword: "" } : mode === "register" ? { acceptTerms: false, phone: "", website: "" } : { remember: true, website: "" }) as never,
  });
  const password = String(form.watch("password" as never) || "");
  const score = passwordScore(password);

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    const path = mode === "login" ? "login" : mode === "register" ? "register" : mode === "forgot" ? "forgot-password" : "reset-password";
    const endpoint = mode === "register" ? "/api/auth/register" : `${base}/${path}`;
    const result = await api(endpoint, { method: "POST", body: JSON.stringify(values) });
    setPending(false);
    if (result.errors) {
      Object.entries(result.errors).forEach(([key, message]) => form.setError(key as never, { message }));
    }
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    if (mode === "login") {
      const who = (result.data as { user?: { name?: string } } | undefined)?.user?.name || "";
      setWelcome({ name: who });
      setTimeout(() => {
        router.push(home);
        router.refresh();
      }, 1700);
      return;
    }
    toast.success(result.message);
    if (mode === "forgot") return;
    if (mode === "reset") router.push(portal === "admin" ? "/admin/login?reset=1" : "/login?reset=1");
    else router.push(home);
    router.refresh();
  }

  const admin = portal === "admin";
  const field = "auth-field mt-1.5 h-12 w-full rounded-xl border-2 border-border bg-card px-4 text-[15px] font-medium text-foreground placeholder:text-muted-foreground/70 outline-none transition hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none";
  const labelClass = "block text-sm font-bold text-foreground";
  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : mode === "forgot" ? "Forgot password" : "Choose a new password";
  const subtitle = mode === "login" ? (admin ? "Sign in to manage ads, local pros and reports." : "Sign in to post ads and manage your listings.") : mode === "register" ? "Post your first ad or list your trade in a few minutes." : mode === "forgot" ? "We will email you a link to set a new password." : "Pick a strong password you have not used elsewhere.";
  const delay = (n: number) => ({ animationDelay: `${0.12 + n * 0.07}s` });
  const iconClass = "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition peer-focus:text-primary";
  const withIcon = `${field} peer !mt-0 pl-11`;
  return (
    <>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="relative">
          <div className="rise-in" style={delay(0)}>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>

          <div className="mt-6 space-y-4">
            <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" {...form.register("website" as never)} />
            {mode === "register" && (
              <label className={`${labelClass} rise-in`} style={delay(1)}>Full name
                <span className="relative mt-1.5 block"><input className={withIcon} {...form.register("name" as never)} /><UserRound className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { name?: { message?: string } }).name?.message} />
              </label>
            )}
            {mode !== "reset" && (
              <label className={`${labelClass} rise-in`} style={delay(2)}>Email
                <span className="relative mt-1.5 block"><input type="email" autoComplete="email" className={withIcon} {...form.register("email" as never)} /><Mail className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { email?: { message?: string } }).email?.message} />
              </label>
            )}
            {mode === "register" && (
              <label className={`${labelClass} rise-in`} style={delay(3)}>Phone <span className="font-normal text-muted-foreground">(optional)</span>
                <span className="relative mt-1.5 block"><input className={withIcon} placeholder="+91 98765 43210" {...form.register("phone" as never)} /><Phone className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { phone?: { message?: string } }).phone?.message} />
              </label>
            )}
            {mode !== "forgot" && (
              <label className={`${labelClass} rise-in`} style={delay(4)}>{mode === "reset" ? "New password" : "Password"}
                <span className="relative mt-1.5 block">
                  <input type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} className={`${withIcon} pr-11`} {...form.register("password" as never)} />
                  <Lock className={iconClass} />
                  <button type="button" aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-primary" onClick={() => setShow((value) => !value)}>
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
                <FieldError message={(form.formState.errors as { password?: { message?: string } }).password?.message} />
              </label>
            )}
            {(mode === "register" || mode === "reset") && password && (
              <div>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((index) => <div key={index} className={`h-1.5 rounded-full transition-colors ${score > index ? "bg-emerald-500" : "bg-muted"}`} />)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{labels[score]} · 8+ chars, upper, lower, number, symbol</p>
              </div>
            )}
            {(mode === "register" || mode === "reset") && (
              <label className={`${labelClass} rise-in`} style={delay(5)}>Confirm password
                <span className="relative mt-1.5 block"><input type={show ? "text" : "password"} className={withIcon} {...form.register("confirmPassword" as never)} /><Lock className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { confirmPassword?: { message?: string } }).confirmPassword?.message} />
              </label>
            )}
            {mode === "login" && (
              <label className={`rise-in flex items-center justify-between gap-2 text-sm text-foreground`} style={delay(5)}>
                <span className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" {...form.register("remember" as never)} /> Remember me</span>
                <Link className="font-bold text-primary hover:underline" href={portal === "admin" ? "/admin/forgot-password" : "/forgot-password"}>Forgot password?</Link>
              </label>
            )}
            {mode === "register" && (
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" {...form.register("acceptTerms" as never)} />
                <span>I accept the <Link className="font-bold text-primary underline" href="/terms">terms</Link> and <Link className="font-bold text-primary underline" href="/privacy">privacy policy</Link>.</span>
              </label>
            )}
            <FieldError message={(form.formState.errors as { acceptTerms?: { message?: string } }).acceptTerms?.message} />
            <motion.button whileTap={{ scale: 0.97 }} disabled={pending} className={`btn-shine rise-in group relative flex w-full items-center justify-center gap-2 ${admin ? "bg-emerald-700 hover:bg-emerald-800" : "bg-[#E8620C] hover:bg-[#cf5608]"} rounded-xl py-3.5 text-base font-extrabold text-white shadow-lg disabled:opacity-70`} style={delay(6)}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {pending ? "Please wait…" : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : mode === "forgot" ? "Send reset link" : "Update password"}
              {!pending && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />}
            </motion.button>
            <div className="rise-in flex flex-wrap items-center justify-between gap-2 text-sm" style={delay(7)}>
              {portal === "customer" && mode === "login" && <span className="text-muted-foreground">New here? <button type="button" className="font-bold text-primary underline-offset-4 hover:underline" onClick={() => onSwitch?.("register")}>Create an account</button></span>}
              {portal === "customer" && mode === "register" && <span className="text-muted-foreground">Already registered? <button type="button" className="font-bold text-primary underline-offset-4 hover:underline" onClick={() => onSwitch?.("login")}>Sign in</button></span>}
              {(mode === "forgot" || mode === "reset" || (admin && mode !== "login")) && <Link className="font-bold text-primary hover:underline" href={portal === "admin" ? "/admin/login" : "/login"}>Back to sign in</Link>}
            </div>
          </div>
      </form>
      {welcome && <WelcomeOverlay name={welcome.name} admin={admin} />}
    </>
  );
}

export function AuthPanel(props: { mode: "login" | "register" | "forgot" | "reset"; portal: "customer" | "admin"; next?: string; token?: string }) {
  const { mode, portal } = props;
  const admin = portal === "admin";
  const tabbed = !admin && (mode === "login" || mode === "register");
  const [tab, setTab] = useState<"login" | "register">(mode === "register" ? "register" : "login");
  const [dir, setDir] = useState(1);
  const active = tabbed ? tab : mode;

  function switchTo(next: "login" | "register") {
    if (next === tab) return;
    setDir(next === "register" ? 1 : -1);
    setTab(next);
    window.history.replaceState(null, "", `${next === "login" ? "/login" : "/register"}${window.location.search}`);
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.15fr_1fr]">
      <aside className={`sticky top-0 hidden h-screen overflow-y-auto overflow-x-hidden lg:block ${admin ? "desk-mat" : "town-wall"}`}>
        {admin ? <ReviewDesk /> : <TownWall />}
      </aside>

      <main className="flex min-w-0 flex-col">
        {/* phones get a short strip of the same wall above the form */}
        <div className={`px-5 pb-5 pt-4 lg:hidden ${admin ? "desk-mat" : "town-wall"}`}>
          <p className="font-display text-xl font-extrabold leading-snug text-white">{admin ? "Keep the town\u2019s wall clean." : "Put your ad up. Find a pair of hands nearby."}</p>
        </div>
        <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-10">
          <Link href={admin ? "/admin/login" : "/"} aria-label="Town Port"><BrandLogo priority className="h-11 sm:h-12" /></Link>
          {admin ? (
            <span className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-bold text-white">Admin</span>
          ) : (
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground transition hover:text-primary"><ArrowLeft className="h-4 w-4" /> Back to site</Link>
          )}
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-6 sm:px-6 lg:justify-center lg:py-8">
          {tabbed && (
            <div role="tablist" aria-label="Sign in or register" className="mb-7 grid grid-cols-2 border-b-2">
              {([["login", "Sign in", LogIn], ["register", "Create account", UserPlus]] as const).map(([key, label, Icon]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => switchTo(key)} className={`relative flex items-center justify-center gap-1.5 pb-3 text-sm font-bold transition-colors ${tab === key ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                  <Icon className="h-4 w-4" /> {label}
                  {tab === key && <motion.span layoutId="auth-tab-line" className="absolute inset-x-0 -bottom-0.5 h-1 bg-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                </button>
              ))}
            </div>
          )}
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={active}
              custom={dir}
              initial={{ opacity: 0, x: dir * 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -30 }}
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <AuthForm {...props} mode={active} onSwitch={switchTo} />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
