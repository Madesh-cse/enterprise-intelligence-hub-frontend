"use client";
import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { loginSchema, type LoginFormData } from "@/schemas/auth.schema";
import { loginUser } from "@/services/auth.service";

const HIGHLIGHTS = [
  {
    icon: Database,
    title: "Your organization's knowledge",
    text: "Pick up where you left off with cited answers and research.",
  },
  {
    icon: Workflow,
    title: "Agents and workflows",
    text: "Monitor autonomous execution and approve pending tasks.",
  },
  {
    icon: ShieldCheck,
    title: "Secure access",
    text: "Authentication with role-based access control.",
  },
];

const controlClass =
  "h-11 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 text-sm text-zinc-900 " +
  "placeholder:text-zinc-400 transition duration-150 hover:border-zinc-400 " +
  "focus:border-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 " +
  "aria-[invalid=true]:border-red-700 aria-[invalid=true]:focus:ring-red-700/10";

const iconClass =
  "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-zinc-900";

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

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
          maskImage: "radial-gradient(ellipse at 30% 20%,#000 30%,transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 30% 20%,#000 30%,transparent 75%)",
        }}
      />
      <Link href="/" className="eih-rise relative flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-zinc-950">
          <Building2 size={18} strokeWidth={1.75} />
        </div>
        <span className="text-sm font-semibold tracking-tight">
          Enterprise Intelligence Hub
        </span>
      </Link>
      <div className="relative max-w-lg">
        <h2
          className="eih-rise text-4xl font-semibold leading-[1.15] tracking-[-0.02em] xl:text-[40px]"
          style={delay(80)}
        >
          Welcome back to your intelligence workspace.
        </h2>
        <p
          className="eih-rise mt-4 text-base leading-7 text-zinc-400"
          style={delay(160)}
        >
          Access knowledge, AI research, intelligent agents and enterprise
          workflows from one place.
        </p>
        <ul className="mt-10 space-y-6">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="eih-rise flex gap-4"
              style={delay(240 + i * 80)}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                <Icon size={16} strokeWidth={1.5} className="text-zinc-200" />
              </div>
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-0.5 text-sm leading-6 text-zinc-400">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p
        className="eih-rise relative border-t border-white/10 pt-6 text-xs text-zinc-500"
        style={delay(560)}
      >
        © 2026 Enterprise Intelligence Hub. All rights reserved.
      </p>
    </aside>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");
    setSuccessMessage("");
    try {
      const response = await loginUser({
        email: data.email,
        password: data.password,
      });
      console.log("Login successful:", response.user);
      setSuccessMessage("Login successful. Redirecting…");
      setTimeout(() => router.push("/dashboard"), 1000);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 401) {
          setServerError("Invalid email or password.");
        } else if (status === 403) {
          setServerError("Your account is inactive. Contact your administrator.");
        } else {
          setServerError(
            error.response?.data?.detail || "Unable to sign in. Please try again."
          );
        }
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <main className="grid min-h-screen bg-zinc-50 lg:grid-cols-[1.05fr_1fr]">
      <style>{`
        @keyframes eih-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        @keyframes eih-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        @keyframes eih-err{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
        .eih-up{animation:eih-up .55s cubic-bezier(.16,1,.3,1) both}
        .eih-rise{animation:eih-rise .7s cubic-bezier(.16,1,.3,1) both}
        .eih-error{animation:eih-err .2s ease-out both}
        @media (prefers-reduced-motion:reduce){.eih-up,.eih-rise,.eih-error{animation:none}}
      `}</style>

      <BrandPanel />

      <section className="flex flex-col">
        <Link
          href="/"
          className="flex items-center gap-2.5 border-b border-zinc-200 bg-white px-6 py-4 lg:hidden"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900 text-white">
            <Building2 size={16} strokeWidth={1.75} />
          </div>
          <span className="text-sm font-semibold text-zinc-900">
            Enterprise Intelligence Hub
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-center bg-white px-6 py-10 sm:px-10 lg:py-12">
          <div className="w-full max-w-100">
            <div className="eih-up mb-8">
              <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Lock size={20} strokeWidth={1.5} />
              </div>
              <h1 className="text-2xl font-semibold tracking-[-0.01em] text-zinc-900">
                Sign in to your account
              </h1>
              <p className="mt-1.5 text-sm leading-6 text-zinc-600">
                Enter your credentials to access your enterprise workspace.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <div className="eih-up" style={delay(60)}>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[13px] font-medium text-zinc-900"
                >
                  Work email
                </label>
                <div className="group relative">
                  <Mail size={16} strokeWidth={1.5} className={iconClass} />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@company.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={controlClass}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p
                    id="email-error"
                    role="alert"
                    className="eih-error mt-1.5 flex items-center gap-1.5 text-xs text-red-700"
                  >
                    <AlertCircle size={13} strokeWidth={1.75} />
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="eih-up" style={delay(120)}>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-[13px] font-medium text-zinc-900"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setServerError(
                        "Password reset will be available in a future feature."
                      )
                    }
                    className="text-xs font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 hover:decoration-zinc-900"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="group relative">
                  <Lock size={16} strokeWidth={1.5} className={iconClass} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    className={`${controlClass} pr-11`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                  >
                    {showPassword ? (
                      <EyeOff size={16} strokeWidth={1.5} />
                    ) : (
                      <Eye size={16} strokeWidth={1.5} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="password-error"
                    role="alert"
                    className="eih-error mt-1.5 flex items-center gap-1.5 text-xs text-red-700"
                  >
                    <AlertCircle size={13} strokeWidth={1.75} />
                    {errors.password.message}
                  </p>
                )}
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="eih-error flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-3"
                >
                  <AlertCircle
                    size={16}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-red-700"
                  />
                  <p className="text-sm text-red-700">{serverError}</p>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="eih-error flex items-start gap-2.5 rounded-md border border-green-200 bg-green-50 p-3"
                >
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-green-700"
                  />
                  <p className="text-sm text-green-700">{successMessage}</p>
                </div>
              )}

              <div className="eih-up pt-2" style={delay(180)}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 text-sm font-medium text-white transition duration-150 hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Sign in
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

            <p
              className="eih-up mt-6 text-center text-sm text-zinc-600"
              style={delay(240)}
            >
              Don&apos;t have an organization account?{" "}
              <Link
                href="/register"
                className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-900"
              >
                Create an account
              </Link>
            </p>

            <p
              className="eih-up mt-8 flex items-center justify-center gap-2 text-xs text-zinc-500"
              style={delay(300)}
            >
              <ShieldCheck size={14} strokeWidth={1.5} />
              Protected enterprise authentication
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}