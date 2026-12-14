"use client";

import { AuthArt } from "@/components/customer/auth-art";
import { BrandLogo } from "@/components/shared/brand-logo";
import { WelcomeOverlay } from "@/components/customer/welcome-overlay";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, LogIn, UserPlus, Mail, Megaphone, Phone, UserRound } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { z } from "zod";
import { api } from "@/lib/client";
import { forgotSchema, loginSchema, passwordScore, registerSchema, resetSchema } from "@/lib/validators/auth";

const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm font-medium text-rose-200">{message}</p>;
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
  const field = "auth-field mt-1.5 h-12 w-full rounded-2xl border border-white/30 bg-white/20 px-4 text-[14px] text-white placeholder-white/70 outline-none backdrop-blur transition hover:bg-white/25 focus:border-white/80 focus:bg-white/30 focus:ring-4 focus:ring-white/20";
  const labelClass = "block text-sm font-semibold text-white/90";
  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : mode === "forgot" ? "Forgot password" : "Choose a new password";
  const subtitle = mode === "login" ? (admin ? "Sign in to manage ads, spaces and payments." : "Sign in to manage your ads and campaigns.") : mode === "register" ? "Join Townport and start advertising in minutes." : mode === "forgot" ? "We will email you a link to set a new password." : "Pick a strong password you have not used elsewhere.";
  const delay = (n: number) => ({ animationDelay: `${0.12 + n * 0.07}s` });
  const iconClass = "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70 transition peer-focus:text-white";
  const withIcon = `${field} peer !mt-0 pl-11`;
  return (
    <>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="relative">
          <div className="rise-in" style={delay(0)}>
            <div className="flex items-center gap-3">
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/25 text-white ring-1 ring-white/40">
                <Megaphone className="h-6 w-6" />
                <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-2xl bg-white/30" />
              </span>
              <div>
                <p className={`text-xs font-bold uppercase tracking-[0.18em] text-white`}>{admin ? "Admin panel" : "Townport"}</p>
                <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">{title}</h1>
              </div>
            </div>
            <p className="mt-3 text-sm text-white/80">{subtitle}</p>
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
              <label className={`${labelClass} rise-in`} style={delay(3)}>Phone <span className={`font-normal text-white/70`}>(optional)</span>
                <span className="relative mt-1.5 block"><input className={withIcon} placeholder="+91 98765 43210" {...form.register("phone" as never)} /><Phone className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { phone?: { message?: string } }).phone?.message} />
              </label>
            )}
            {mode !== "forgot" && (
              <label className={`${labelClass} rise-in`} style={delay(4)}>{mode === "reset" ? "New password" : "Password"}
                <span className="relative mt-1.5 block">
                  <input type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} className={`${withIcon} pr-11`} {...form.register("password" as never)} />
                  <Lock className={iconClass} />
                  <button type="button" aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 transition hover:text-white" onClick={() => setShow((value) => !value)}>
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
                <FieldError message={(form.formState.errors as { password?: { message?: string } }).password?.message} />
              </label>
            )}
            {(mode === "register" || mode === "reset") && password && (
              <div>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((index) => <div key={index} className={`h-1.5 rounded-full transition-colors ${score > index ? "bg-emerald-300" : "bg-white/25"}`} />)}
                </div>
                <p className="mt-1 text-xs text-white/70">{labels[score]} · 8+ chars, upper, lower, number, symbol</p>
              </div>
            )}
            {(mode === "register" || mode === "reset") && (
              <label className={`${labelClass} rise-in`} style={delay(5)}>Confirm password
                <span className="relative mt-1.5 block"><input type={show ? "text" : "password"} className={withIcon} {...form.register("confirmPassword" as never)} /><Lock className={iconClass} /></span>
                <FieldError message={(form.formState.errors as { confirmPassword?: { message?: string } }).confirmPassword?.message} />
              </label>
            )}
            {mode === "login" && (
              <label className={`rise-in flex items-center justify-between gap-2 text-sm text-white`} style={delay(5)}>
                <span className="flex items-center gap-2"><input type="checkbox" className={admin ? "accent-white" : "accent-white"} {...form.register("remember" as never)} /> Remember me</span>
                <Link className={`font-medium text-white hover:underline`} href={portal === "admin" ? "/admin/forgot-password" : "/forgot-password"}>Forgot password?</Link>
              </label>
            )}
            {mode === "register" && (
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1 accent-white" {...form.register("acceptTerms" as never)} />
                <span>I accept the <Link className="font-semibold text-white underline" href="/terms">terms</Link> and <Link className="font-semibold text-white underline" href="/privacy">privacy policy</Link>.</span>
              </label>
            )}
            <FieldError message={(form.formState.errors as { acceptTerms?: { message?: string } }).acceptTerms?.message} />
            <motion.button whileTap={{ scale: 0.97 }} disabled={pending} className="btn-shine rise-in group relative flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-bold text-white shadow-xl shadow-slate-950/30 transition hover:bg-slate-800 disabled:opacity-70" style={delay(6)}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {pending ? "Please wait…" : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : mode === "forgot" ? "Send reset link" : "Update password"}
              {!pending && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />}
            </motion.button>
            <div className="rise-in flex flex-wrap items-center justify-between gap-2 text-sm" style={delay(7)}>
              {portal === "customer" && mode === "login" && <span className="text-white/80">New here? <button type="button" className="font-bold text-white underline-offset-4 hover:underline" onClick={() => onSwitch?.("register")}>Create an account</button></span>}
              {portal === "customer" && mode === "register" && <span className="text-white/80">Already registered? <button type="button" className="font-bold text-white underline-offset-4 hover:underline" onClick={() => onSwitch?.("login")}>Sign in</button></span>}
              {(mode === "forgot" || mode === "reset" || (admin && mode !== "login")) && <Link className={`font-semibold text-white hover:underline`} href={portal === "admin" ? "/admin/login" : "/login"}>Back to sign in</Link>}
            </div>
          </div>
      </form>
      {welcome && <WelcomeOverlay name={welcome.name} admin={admin} />}
    </>
  );
}

const CUSTOMER_SHAPES = [
  { c: "-left-16 top-[6%] h-56 w-56 rounded-[3rem] bg-gradient-to-br from-fuchsia-400 to-indigo-600", r: 14, d: 0 },
  { c: "left-[18%] -top-20 h-44 w-44 rounded-full border-[34px] border-violet-400/80", r: 0, d: 1 },
  { c: "-right-12 top-[10%] h-52 w-52 rounded-[3rem] bg-gradient-to-br from-indigo-300 to-blue-600", r: -18, d: 0.6 },
  { c: "right-[14%] -bottom-24 h-64 w-64 rounded-full border-[42px] border-indigo-300/70", r: 0, d: 1.6 },
  { c: "-left-10 bottom-[4%] h-60 w-60 rounded-[3.5rem] bg-gradient-to-br from-blue-400 to-violet-600", r: -12, d: 2.2 },
  { c: "left-[46%] -bottom-16 h-36 w-36 rounded-[2rem] bg-gradient-to-br from-pink-400 to-fuchsia-600", r: 20, d: 0.9 },
];

const ADMIN_SHAPES = [
  { c: "-left-16 top-[8%] h-56 w-56 rounded-[2.5rem] bg-gradient-to-br from-emerald-400 to-teal-700", r: 12, d: 0 },
  { c: "left-[18%] -top-20 h-44 w-44 rounded-full border-[30px] border-cyan-400/50", r: 0, d: 1 },
  { c: "-right-12 top-[10%] h-52 w-52 rounded-[2.5rem] bg-gradient-to-br from-cyan-300 to-sky-700", r: -16, d: 0.6 },
  { c: "right-[14%] -bottom-24 h-64 w-64 rounded-full border-[38px] border-emerald-300/40", r: 0, d: 1.6 },
  { c: "-left-10 bottom-[4%] h-60 w-60 rounded-[3rem] bg-gradient-to-br from-slate-500 to-slate-800", r: -10, d: 2.2 },
  { c: "left-[46%] -bottom-16 h-36 w-36 rounded-[2rem] bg-gradient-to-br from-teal-300 to-emerald-600", r: 18, d: 0.9 },
];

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
    <div className={`relative flex min-h-screen items-center justify-center overflow-hidden p-4 ${admin ? "bg-gradient-to-br from-slate-950 via-slate-900 to-teal-900" : "bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700"} sm:p-8`}>
      {(admin ? ADMIN_SHAPES : CUSTOMER_SHAPES).map((shape, index) => (
        <motion.div
          key={index}
          aria-hidden
          className={`absolute shadow-[inset_-14px_-14px_34px_rgba(15,23,42,0.35),inset_12px_12px_30px_rgba(255,255,255,0.35)] ${shape.c}`}
          style={{ rotate: shape.r }}
          animate={{ y: [0, -22, 0], rotate: [shape.r, shape.r + 6, shape.r] }}
          transition={{ duration: 9 + index, repeat: Infinity, ease: "easeInOut", delay: shape.d }}
        />
      ))}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
      {!admin && (
        <Link href="/" className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25 sm:left-6 sm:top-6"><ArrowLeft className="h-4 w-4" /> Back to site</Link>
      )}

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 22 }}
        className="relative z-10 grid min-h-[600px] w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/35 bg-white/15 shadow-[0_40px_100px_-20px_rgba(15,23,42,0.6)] backdrop-blur-2xl lg:grid-cols-[1.05fr_1fr]"
      >
        <div className="relative hidden bg-white/20 backdrop-blur-xl lg:block lg:rounded-r-[8rem]">
          <div aria-hidden className={`absolute inset-0 rounded-r-[8rem] bg-gradient-to-br from-white/25 via-transparent ${admin ? "to-emerald-400/20" : "to-fuchsia-400/20"}`} />
          <AuthArt admin={admin} />
        </div>

        <div className="relative flex flex-col justify-center px-6 py-10 sm:px-12">
          <div className="mb-6 flex justify-center lg:hidden"><BrandLogo glass priority className="text-2xl" /></div>
          {tabbed ? (
            <div role="tablist" aria-label="Sign in or register" className="relative mb-7 flex justify-center gap-2">
              {([["login", "Sign In", LogIn], ["register", "Sign Up", UserPlus]] as const).map(([key, label, Icon]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => switchTo(key)} className={`relative flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold transition-colors ${tab === key ? "text-white" : "bg-white/20 text-white/85 hover:bg-white/30"}`}>
                  {tab === key && <motion.span layoutId="auth-tab-pill" className="absolute inset-0 rounded-full bg-slate-900 shadow-lg shadow-slate-950/30" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                  <span className="relative z-10 flex items-center gap-1.5"><Icon className="h-4 w-4" /> {label}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mb-7 flex justify-center"><span className="rounded-full bg-slate-900 px-5 py-2 text-sm font-bold text-white shadow-lg">{admin ? "Admin Console" : "Townport"}</span></div>
          )}
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={active}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: dir * -40, filter: "blur(6px)" }}
              transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <AuthForm {...props} mode={active} onSwitch={switchTo} />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
