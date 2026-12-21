"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { AlignLeft, ArrowRight, Building2, Database, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, ShieldCheck, Workflow } from "lucide-react";
import { loginSchema, type LoginFormData } from "@/schemas/auth.schema";
import { useAuth } from "@/context/AuthContext";
const HIGHLIGHTS = [
  { icon: Database, title: "Cited Enterprise RAG", text: "Source-grounded synthesis with document-level ACL enforcement." },
  { icon: Workflow, title: "Audited Agents & Workflows", text: "Full span waterfalls, approval gates, and deterministic policy guardrails." },
];
const controlClass =
  "h-9 w-full rounded-md border border-zinc-300 bg-white px-9 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 aria-[invalid=true]:border-red-700";
const ssoClass = "flex h-9 w-full items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white text-xs font-medium text-zinc-900 hover:bg-zinc-100";
const iconClass = "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500";
function BrandPanel() {
  return (
    <aside className="hidden flex-col justify-between gap-10 bg-zinc-950 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[40px_40px] p-10 text-white lg:flex">
      <Link href="/" className="flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-zinc-950">
          <AlignLeft size={18} strokeWidth={2.5} />
        </span>
        <span>
          <span className="block text-sm font-semibold">Enterprise Intelligence Hub</span>
          <span className="block font-mono text-xs text-zinc-400">EIH · Console v2.4</span>
        </span>
      </Link>
      <div className="max-w-md">
        <h2 className="text-2xl leading-8 font-semibold tracking-tight">Enterprise intelligence, governed from one control plane.</h2>
        <p className="mt-3 text-sm leading-5 text-zinc-300">
          Access cited internal knowledge, autonomous research, multi-agent workflows, and real-time observability with strict tenant isolation.
        </p>
        <ul className="mt-6 space-y-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3 rounded-lg border border-white/5 bg-zinc-900 p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-800">
                <Icon size={16} strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-0.5 text-xs text-zinc-400">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-lg border border-white/5 bg-zinc-900 p-4 text-xs">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <span className="flex items-center gap-2 font-medium">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              All Regions Operational
            </span>
            <span className="font-mono text-zinc-500">99.98% SLA</span>
          </div>
          <p className="pt-2 font-mono text-zinc-400">SOC 2 Type II · ISO 27001 · SAML 2.0 · Zero Data Retention</p>
        </div>
      </div>
      <div className="flex justify-between border-t border-white/10 pt-4 text-xs text-zinc-400">
        <span>© 2026 Enterprise Intelligence Hub</span>
        <span className="font-mono">US-EAST · EU-CENTRAL</span>
      </div>
    </aside>
  );
}
export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });
  const onSubmit = async (data: LoginFormData) => {
    setServerError("");
    setSuccessMessage("");
    try {
      await login(data);
      setSuccessMessage("Login successful. Redirecting...");
      router.replace("/dashboard");
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        setServerError("Something went wrong. Please try again.");
        return;
      }
      const status = error.response?.status;
      if (status === 401) setServerError("Invalid email or password.");
      else if (status === 403) setServerError("Your account is inactive. Contact your administrator.");
      else setServerError(error.response?.data?.detail || "Unable to sign in. Please try again.");
    }
  };
  return (
    <main className="grid min-h-screen bg-zinc-50 lg:grid-cols-[5fr_7fr]">
      <BrandPanel />
      <section className="flex flex-col gap-8 p-6 sm:p-10">
        <header className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-zinc-600">
          <span className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-green-700" />
            TLS 1.3 Encrypted Session
          </span>
          <Link href="/help" className="hover:text-zinc-900">
            IT Helpdesk &amp; Docs
          </Link>
        </header>
        <div className="mx-auto my-auto w-full max-w-100">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Sign in to EIH</h1>
          <p className="mt-1.5 text-sm leading-5 text-zinc-600">Authenticate with your enterprise identity provider or workspace credentials.</p>
          <div className="mt-5 space-y-2">
            <button type="button" onClick={() => setServerError("Enterprise SSO is not available yet.")} className={ssoClass}>
              <Building2 size={16} strokeWidth={1.5} />
              Continue with Enterprise SSO (SAML / OIDC)
            </button>
            <button type="button" onClick={() => setServerError("Passkey sign-in is not available yet.")} className={ssoClass}>
              <KeyRound size={16} strokeWidth={1.5} />
              Sign in with Passkey
            </button>
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
            <span className="h-px flex-1 bg-zinc-200" />
            or continue with credentials
            <span className="h-px flex-1 bg-zinc-200" />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-xs font-medium text-zinc-900">
                Work email
              </label>
              <div className="relative">
                <Mail size={16} strokeWidth={1.5} className={iconClass} />
                <input id="email" type="email" autoComplete="email" placeholder="alex.morgan@northwind.io" aria-invalid={!!errors.email} className={controlClass} {...register("email")} />
              </div>
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-red-700">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium">
                <label htmlFor="password" className="text-zinc-900">
                  Password
                </label>
                <button type="button" onClick={() => setServerError("Password reset will be available in a future feature.")} className="text-zinc-600 underline hover:text-zinc-900">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} strokeWidth={1.5} className={iconClass} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={!!errors.password}
                  className={controlClass}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-900"
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="mt-1 text-xs text-red-700">
                  {errors.password.message}
                </p>
              )}
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-600">
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-zinc-900" />
              Keep this device verified for 30 days
            </label>
            {serverError && (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {serverError}
              </p>
            )}
            {successMessage && (
              <p role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {successMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 text-xs font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              {isSubmitting ? "Signing in…" : "Sign in"}
              {!isSubmitting && <ArrowRight size={14} />}
            </button>
          </form>
          <div className="mt-5 border-t border-zinc-200 pt-3 text-center text-xs text-zinc-600">
            <p>
              New to Northwind Global?{" "}
              <Link href="/register" className="font-medium text-zinc-950 underline">
                Request workspace access
              </Link>
            </p>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-zinc-500">
              <ShieldCheck size={14} strokeWidth={1.5} />
              Protected by role-based access control &amp; hardware MFA
            </p>
          </div>
        </div>
        <footer className="flex justify-center gap-2 text-xs text-zinc-500">
          <Link href="/privacy">Privacy</Link>·<Link href="/terms">Terms</Link>·<Link href="/security">Security &amp; Trust</Link>
        </footer>
      </section>
    </main>
  );
}