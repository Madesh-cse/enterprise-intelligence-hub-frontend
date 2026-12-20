"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  ChevronDown,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import {
  registerSchema,
  type RegisterFormData,
} from "@/schemas/auth.schema";

import { registerCompany } from "@/services/auth.service";

// ---------------------------------------------
// Constants
// ---------------------------------------------

const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Finance",
  "Education",
  "Manufacturing",
  "Retail",
  "Consulting",
  "Other",
];

const BENEFITS = [
  {
    icon: Database,
    title: "Unified knowledge",
    text: "Search every document, wiki and data source with cited answers.",
  },
  {
    icon: Workflow,
    title: "Agents and automation",
    text: "Delegate research and run approval workflows end to end.",
  },
  {
    icon: BarChart3,
    title: "Full observability",
    text: "Track usage, latency and cost across every team and model.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise governance",
    text: "Role-based access, audit logs and AI guardrails built in.",
  },
];

const STATS = [
  { value: "99.9%", label: "Uptime target" },
  { value: "50+", label: "Data connectors" },
  { value: "<2s", label: "Median answer time" },
];

const STRENGTH_LABELS = [
  "Too short",
  "Weak",
  "Fair",
  "Good",
  "Strong",
];

const controlClass =
  "h-11 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 text-sm text-zinc-900 " +
  "placeholder:text-zinc-400 transition duration-150 hover:border-zinc-400 " +
  "focus:border-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 " +
  "aria-[invalid=true]:border-red-700 aria-[invalid=true]:focus:ring-red-700/10";

const delay = (ms: number): CSSProperties => ({
  animationDelay: `${ms}ms`,
});

// ---------------------------------------------
// Password Strength
// ---------------------------------------------

const getScore = (password: string) =>
  [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

function PasswordStrength({
  password,
}: {
  password: string;
}) {
  if (!password) {
    return <>Use at least 8 characters.</>;
  }

  const score = getScore(password);

  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              segment <= score ? "bg-zinc-900" : "bg-zinc-200"
            }`}
          />
        ))}
      </div>

      <span className="w-14 text-right font-medium text-zinc-600">
        {STRENGTH_LABELS[score]}
      </span>
    </div>
  );
}

// ---------------------------------------------
// Reusable Form Field
// ---------------------------------------------

type FormFieldProps = {
  id: string;
  label: string;
  icon: LucideIcon;
  index: number;
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
};

function FormField({
  id,
  label,
  icon: Icon,
  index,
  optional,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="eih-up" style={delay(index * 60)}>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-zinc-900"
      >
        <span>{label}</span>

        {optional && (
          <span className="text-xs font-normal text-zinc-500">
            Optional
          </span>
        )}
      </label>

      <div className="group relative">
        <Icon
          size={16}
          strokeWidth={1.5}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-zinc-900"
        />

        {children}
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="eih-error mt-1.5 flex items-center gap-1.5 text-xs text-red-700"
        >
          <AlertCircle size={13} strokeWidth={1.75} />
          {error}
        </p>
      ) : (
        hint && (
          <div className="mt-1.5 text-xs text-zinc-500">
            {hint}
          </div>
        )
      )}
    </div>
  );
}

// ---------------------------------------------
// Branding Panel
// ---------------------------------------------

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-zinc-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at 30% 20%,#000 30%,transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 30% 20%,#000 30%,transparent 75%)",
        }}
      />

      <div className="eih-rise relative flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-zinc-950">
          <Building2 size={18} strokeWidth={1.75} />
        </div>

        <span className="text-sm font-semibold tracking-tight">
          Enterprise Intelligence Hub
        </span>
      </div>

      <div className="relative max-w-lg">
        <h2
          className="eih-rise text-4xl font-semibold leading-[1.15] tracking-[-0.02em] xl:text-[40px]"
          style={delay(80)}
        >
          One workspace for your organization&apos;s intelligence.
        </h2>

        <p
          className="eih-rise mt-4 text-base leading-7 text-zinc-400"
          style={delay(160)}
        >
          Connect your knowledge, deploy AI agents and automate
          workflows with the security and control enterprises require.
        </p>

        <ul className="mt-10 space-y-6">
          {BENEFITS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="eih-rise flex gap-4"
              style={delay(240 + i * 80)}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                <Icon
                  size={16}
                  strokeWidth={1.5}
                  className="text-zinc-200"
                />
              </div>

              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-0.5 text-sm leading-6 text-zinc-400">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dl
        className="eih-rise relative grid grid-cols-3 gap-6 border-t border-white/10 pt-6"
        style={delay(600)}
      >
        {STATS.map(({ value, label }) => (
          <div key={label}>
            <dt className="text-xs text-zinc-500">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

// ---------------------------------------------
// Registration Component
// ---------------------------------------------

export default function RegisterForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      company_name: "",
      full_name: "",
      email: "",
      password: "",
      industry: "",
    },
  });

  const password = watch("password");

  // -------------------------------------------
  // Registration API Integration
  // -------------------------------------------

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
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

      setSuccessMessage(
        "Your organization has been created successfully. Redirecting to login..."
      );

      setTimeout(() => {
        router.push("/login");
      }, 1500);

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.detail;

        setApiError(
          typeof message === "string"
            ? message
            : error.response?.status === 409
              ? "An account with this email already exists."
              : error.response?.status === 500
                ? "Server error. Please try again later."
                : "Registration failed. Please try again."
        );
      } else {
        setApiError(
          "Something went wrong. Please try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // -------------------------------------------
  // UI
  // -------------------------------------------

  return (
    <main className="grid min-h-screen bg-zinc-50 lg:grid-cols-[1.05fr_1fr]">
      <style>{`
        @keyframes eih-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: none; }
        }

        @keyframes eih-rise {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: none; }
        }

        @keyframes eih-err {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: none; }
        }

        .eih-up {
          animation: eih-up .55s cubic-bezier(.16,1,.3,1) both;
        }

        .eih-rise {
          animation: eih-rise .7s cubic-bezier(.16,1,.3,1) both;
        }

        .eih-error {
          animation: eih-err .2s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .eih-up, .eih-rise, .eih-error {
            animation: none;
          }
        }
      `}</style>

      <BrandPanel />

      <section className="flex flex-col">
        {/* Mobile Branding */}
        <header className="flex items-center gap-2.5 border-b border-zinc-200 bg-white px-6 py-4 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900 text-white">
            <Building2 size={16} strokeWidth={1.75} />
          </div>

          <span className="text-sm font-semibold text-zinc-900">
            Enterprise Intelligence Hub
          </span>
        </header>

        <div className="flex flex-1 items-center justify-center bg-white px-6 py-10 sm:px-10 lg:py-12">
          <div className="w-full max-w-100">

            {/* Heading */}
            <div className="eih-up mb-8">
              <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Building2 size={20} strokeWidth={1.5} />
              </div>

              <h1 className="text-2xl font-semibold tracking-[-0.01em] text-zinc-900">
                Create your organization
              </h1>

              <p className="mt-1.5 text-sm leading-6 text-zinc-600">
                Set up your Enterprise Intelligence Hub workspace
                in a few minutes.
              </p>
            </div>

            {/* Registration Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              {/* Company Name */}
              <FormField
                id="company_name"
                label="Company name"
                icon={Building2}
                index={1}
                error={errors.company_name?.message}
              >
                <input
                  id="company_name"
                  type="text"
                  autoComplete="organization"
                  placeholder="Northwind Global"
                  aria-invalid={!!errors.company_name}
                  aria-describedby={
                    errors.company_name
                      ? "company_name-error"
                      : undefined
                  }
                  className={controlClass}
                  {...register("company_name")}
                />
              </FormField>

              {/* Full Name */}
              <FormField
                id="full_name"
                label="Your full name"
                icon={User}
                index={2}
                error={errors.full_name?.message}
              >
                <input
                  id="full_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  aria-invalid={!!errors.full_name}
                  aria-describedby={
                    errors.full_name
                      ? "full_name-error"
                      : undefined
                  }
                  className={controlClass}
                  {...register("full_name")}
                />
              </FormField>

              {/* Email */}
              <FormField
                id="email"
                label="Work email"
                icon={Mail}
                index={3}
                error={errors.email?.message}
              >
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={
                    errors.email ? "email-error" : undefined
                  }
                  className={controlClass}
                  {...register("email")}
                />
              </FormField>

              {/* Password */}
              <FormField
                id="password"
                label="Password"
                icon={Lock}
                index={4}
                error={errors.password?.message}
                hint={<PasswordStrength password={password} />}
              >
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password
                      ? "password-error"
                      : undefined
                  }
                  className={`${controlClass} pr-11`}
                  {...register("password")}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                >
                  {showPassword ? (
                    <EyeOff size={16} strokeWidth={1.5} />
                  ) : (
                    <Eye size={16} strokeWidth={1.5} />
                  )}
                </button>
              </FormField>

              {/* Industry */}
              <FormField
                id="industry"
                label="Industry"
                icon={Briefcase}
                index={5}
                optional
                error={errors.industry?.message}
              >
                <select
                  id="industry"
                  aria-invalid={!!errors.industry}
                  className={`${controlClass} appearance-none pr-10`}
                  {...register("industry")}
                >
                  <option value="">
                    Select your industry
                  </option>

                  {INDUSTRIES.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                />
              </FormField>

              {/* API Error */}
              {apiError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                  <span>{apiError}</span>
                </div>
              )}

              {/* API Success */}
              {successMessage && (
                <div
                  role="status"
                  className="rounded-md border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-700"
                >
                  {successMessage}
                </div>
              )}

              {/* Submit Button */}
              <div className="eih-up pt-2" style={delay(360)}>
                <button
                  type="submit"
                  disabled={isLoading || !!successMessage}
                  className="group flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 text-sm font-medium text-white transition duration-150 hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                      Creating organization...
                    </>
                  ) : (
                    <>
                      Create organization
                      <ArrowRight
                        size={16}
                        strokeWidth={1.75}
                        className="transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Login Link */}
            <p
              className="eih-up mt-6 text-center text-sm text-zinc-600"
              style={delay(420)}
            >
              Already have an account?{" "}
              <a
                href="/login"
                className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-900"
              >
                Sign in
              </a>
            </p>

            {/* Footer */}
            <p
              className="eih-up mt-6 text-center text-xs leading-5 text-zinc-500"
              style={delay(480)}
            >
              By creating an organization, you agree to our{" "}
              <a
                href="/terms"
                className="underline underline-offset-2 hover:text-zinc-900"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                className="underline underline-offset-2 hover:text-zinc-900"
              >
                Privacy Policy
              </a>
              .
            </p>

          </div>
        </div>
      </section>
    </main>
  );
}