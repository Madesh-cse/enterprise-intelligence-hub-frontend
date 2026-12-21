"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Activity, AlignLeft, ArrowRight, Building2, ChevronDown, Database, Eye, EyeOff, Loader2, Lock, Mail, User, type LucideIcon } from "lucide-react";
import { registerSchema, type RegisterFormData } from "@/schemas/auth.schema";
import { registerCompany } from "@/services/auth.service";
const INDUSTRIES = ["Financial Services", "Technology", "Healthcare", "Education", "Manufacturing", "Retail", "Consulting", "Other"];
const REGIONS = ["US East (Virginia) — Standard", "EU Central (Frankfurt)"];
const BENEFITS = [
  { icon: Database, title: "Unified Enterprise Knowledge", text: "Index SharePoint, Confluence, and S3 with document-level ACLs." },
  { icon: Activity, title: "Observability & Governance", text: "Full trace waterfalls, token attribution, PII redaction, and audit logs." },
];
const STATS = [
  { value: "99.98%", label: "Uptime SLA" },
  { value: "50+", label: "Connectors" },
  { value: "<2s", label: "Median RAG" },
];
const controlClass =
  "h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 aria-[invalid=true]:border-red-700";
type FieldProps = {
  id: string;
  label: string;
  icon?: LucideIcon;
  error?: string;
  children: ReactNode;
};
function Field({ id, label, icon: Icon, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-zinc-900">
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon size={16} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500" />}
        {children}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
function SelectArrow() {
  return <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500" />;
}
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
        <h2 className="text-2xl leading-8 font-semibold tracking-tight">One control plane for your organization&apos;s intelligence.</h2>
        <p className="mt-3 text-sm leading-5 text-zinc-300">
          Connect internal knowledge, deploy audited AI agents, and automate workflows with enterprise tenant isolation from day one.
        </p>
        <ul className="mt-6 space-y-3">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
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
        <dl className="mt-6 grid grid-cols-3 gap-4 rounded-lg border border-white/5 bg-zinc-900 p-4">
          {STATS.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs text-zinc-400">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex justify-between border-t border-white/10 pt-4 text-xs text-zinc-400">
        <span>© 2026 Enterprise Intelligence Hub</span>
        <span className="font-mono">SOC 2 · ISO 27001</span>
      </div>
    </aside>
  );
}
export default function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [region, setRegion] = useState(REGIONS[0]);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { company_name: "", full_name: "", email: "", password: "", industry: "" },
  });
  const password = watch("password") ?? "";
  const score = [password.length >= 8, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  const onSubmit = async (data: RegisterFormData) => {
    setApiError("");
    setSuccessMessage("");
    try {
      await registerCompany({
        company_name: data.company_name.trim(),
        full_name: data.full_name.trim(),
        email: data.email.trim(),
        password: data.password,
        industry: data.industry || undefined,
      });
      setSuccessMessage("Your organization has been created successfully. Redirecting to login...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        setApiError("Something went wrong. Please try again.");
        return;
      }
      const detail = error.response?.data?.detail;
      const status = error.response?.status;
      if (typeof detail === "string") setApiError(detail);
      else if (status === 409) setApiError("An account with this email already exists.");
      else if (status === 500) setApiError("Server error. Please try again later.");
      else setApiError("Registration failed. Please try again.");
    }
  };
  return (
    <main className="grid min-h-screen bg-zinc-50 lg:grid-cols-[5fr_7fr]">
      <BrandPanel />
      <section className="flex flex-col gap-8 p-6 sm:p-10">
        <header className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-zinc-600">
          <span className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-green-700" />
            TLS 1.3 Isolated Tenant Provisioning
          </span>
          <Link href="/docs" className="hover:text-zinc-900">
            Enterprise Sales &amp; Docs
          </Link>
        </header>
        <div className="mx-auto my-auto w-full max-w-105">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">Create your organization</h1>
          <p className="mt-1.5 text-sm leading-5 text-zinc-600">Provision your Enterprise Intelligence Hub workspace in a few steps.</p>
          <button
            type="button"
            onClick={() => setApiError("Enterprise SSO is not available yet.")}
            className="mt-5 flex h-9 w-full items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white text-xs font-medium text-zinc-900 hover:bg-zinc-100"
          >
            <Building2 size={16} strokeWidth={1.5} />
            Provision with Enterprise SSO (Entra / Okta)
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
            <span className="h-px flex-1 bg-zinc-200" />
            or create with work credentials
            <span className="h-px flex-1 bg-zinc-200" />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="company_name" label="Company name" error={errors.company_name?.message}>
                <input id="company_name" autoComplete="organization" placeholder="Northwind Global" aria-invalid={!!errors.company_name} className={controlClass} {...register("company_name")} />
              </Field>
              <Field id="industry" label="Industry" error={errors.industry?.message}>
                <select id="industry" aria-invalid={!!errors.industry} className={`${controlClass} appearance-none pr-9`} {...register("industry")}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((industry) => (
                    <option key={industry}>{industry}</option>
                  ))}
                </select>
                <SelectArrow />
              </Field>
            </div>
            <Field id="full_name" label="Your full name" icon={User} error={errors.full_name?.message}>
              <input id="full_name" autoComplete="name" placeholder="Alex Morgan" aria-invalid={!!errors.full_name} className={`${controlClass} pl-9`} {...register("full_name")} />
            </Field>
            <Field id="email" label="Work email" icon={Mail} error={errors.email?.message}>
              <input id="email" type="email" autoComplete="email" placeholder="alex.morgan@northwind.io" aria-invalid={!!errors.email} className={`${controlClass} pl-9`} {...register("email")} />
            </Field>
            <Field id="region" label="Data residency region">
              <select id="region" value={region} onChange={(event) => setRegion(event.target.value)} className={`${controlClass} appearance-none pr-9`}>
                {REGIONS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <SelectArrow />
            </Field>
            <div>
              <Field id="password" label="Password" icon={Lock} error={errors.password?.message}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  aria-invalid={!!errors.password}
                  className={`${controlClass} px-9`}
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
              </Field>
              <div className="mt-2 flex gap-1" aria-hidden>
                {[1, 2, 3, 4].map((segment) => (
                  <span key={segment} className={`h-1 flex-1 rounded-full ${segment <= score ? "bg-zinc-900" : "bg-zinc-200"}`} />
                ))}
              </div>
              <p className="mt-1 text-xs text-zinc-500">Use 8+ characters with uppercase, number, and symbol.</p>
            </div>
            {apiError && (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {apiError}
              </p>
            )}
            {successMessage && (
              <p role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {successMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting || !!successMessage}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 text-xs font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
              {isSubmitting ? "Creating organization..." : "Create organization"}
              {!isSubmitting && <ArrowRight size={14} />}
            </button>
          </form>
          <div className="mt-5 border-t border-zinc-200 pt-4 text-center text-xs text-zinc-600">
            <p>
              Already have an organization?{" "}
              <Link href="/login" className="font-medium text-zinc-950 underline">
                Sign in
              </Link>
            </p>
            <p className="mt-2 text-zinc-500">
              By creating an organization, you agree to our <Link href="/terms" className="underline">Terms</Link>,{" "}
              <Link href="/privacy" className="underline">Privacy Policy</Link>, and <Link href="/dpa" className="underline">DPA</Link>.
            </p>
          </div>
        </div>
        <footer className="text-center text-xs text-zinc-500">Zero Data Retention enabled by default</footer>
      </section>
    </main>
  );
}