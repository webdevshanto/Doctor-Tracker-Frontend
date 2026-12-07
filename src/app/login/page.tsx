"use client";

// Authenticates administrators and routes successful sign-ins to the workspace.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { ErrorMessage } from "@/components/Feedback";
import { roleHomePath } from "@/lib/auth";
import type { ApiEnvelope, AuthUser } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiRequest<ApiEnvelope<{ user: AuthUser }>>("/auth/me")
      .then(({ data }) => {
        if (!active) return;
        router.replace(
          data.user.mustChangePassword
            ? "/change-password"
            : roleHomePath(data.user.role),
        );
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof ApiRequestError && cause.status === 401) {
          setChecking(false);
          return;
        }

        setError(
          cause instanceof Error
            ? cause.message
            : "Could not connect to the API. Check that the backend is running.",
        );
        setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await apiRequest<ApiEnvelope<{ user: AuthUser }>>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      // Cache Components may preserve route state during navigation, so clear credentials before redirecting.
      setEmail("");
      setPassword("");
      setBusy(false);
      router.replace(
        response.data.user.mustChangePassword
          ? "/change-password"
          : roleHomePath(response.data.user.role),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f6f1] px-5">
        <div className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 px-5 py-4 text-sm text-slate-500 shadow-sm" role="status">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-teal-700" />
          Checking your session…
        </div>
      </main>
    );
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-[#f5f6f1] lg:grid-cols-[1.05fr_0.95fr]">
      <Link
        className="absolute right-5 top-5 z-20 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur transition hover:border-teal-200 hover:text-teal-800 lg:right-8 lg:top-8"
        href="/"
      >
        <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
          <path d="M9 12h12" />
        </svg>
        Back to home
      </Link>
      <motion.section
        animate={{ opacity: 1, x: 0 }}
        className="relative hidden overflow-hidden bg-[#16332f] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16"
        initial={shouldReduceMotion ? false : { opacity: 0, x: -18 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute -right-36 -top-32 size-[34rem] rounded-full border border-white/[0.07]" />
        <div className="absolute -right-16 -top-12 size-[26rem] rounded-full border border-white/[0.07]" />
        <div className="absolute -bottom-48 -left-40 size-[30rem] rounded-full bg-teal-500/10 blur-3xl" />
        <Link className="relative flex items-center gap-3" href="/">
          <span className="grid size-11 place-items-center rounded-2xl bg-teal-300 text-xl font-bold text-[#16332f] shadow-lg shadow-teal-950/20">
            +
          </span>
          <span>
            <span className="block text-sm font-bold">Doctor Tracker</span>
            <span className="block text-xs text-teal-100/65">Care, clearly organized</span>
          </span>
        </Link>
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-100/10 bg-white/[0.05] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-200">
            <span className="size-1.5 rounded-full bg-teal-300" />
            A calmer way to coordinate care
          </p>
          <h1 className="mt-6 max-w-lg text-5xl font-semibold leading-[1.05] tracking-[-0.055em] xl:text-6xl">
            Your care team, connected.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-7 text-teal-50/65">
            Keep doctor profiles, patient records, and meaningful insights together in one
            secure workspace.
          </p>
          <div className="mt-9 flex flex-wrap gap-2">
            {["Doctors", "Patients", "Insights"].map((item) => (
              <span
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-teal-50/80"
                key={item}
              >
                {item}
              </span>
            ))}
          </div>
          <div className="mt-12 max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-100/50">Connected care</span>
              <span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_12px_2px_rgba(110,231,183,0.25)]" />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex -space-x-2">
                {["DR", "PT", "+"].map((label, index) => (
                  <span className={`grid size-8 place-items-center rounded-full border-2 border-[#1b4038] text-[9px] font-bold ${index === 2 ? "bg-teal-300 text-[#16332f]" : "bg-white/10 text-teal-50"}`} key={label}>{label}</span>
                ))}
              </div>
              <p className="text-xs text-teal-50/70">One clear view of your practice</p>
            </div>
          </div>
        </div>
        <p className="relative text-xs text-teal-100/50">Secure administration portal</p>
      </motion.section>

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="relative flex items-center justify-center px-5 py-12 sm:px-10"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        transition={{ delay: 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute right-0 top-0 -z-0 size-72 rounded-full bg-teal-100/50 blur-3xl" />
        <div className="relative z-10 w-full max-w-md">
          <Link className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-800 lg:hidden" href="/">
            <span className="grid size-9 place-items-center rounded-xl bg-[#173e36] text-lg text-teal-200">+</span>
            Doctor Tracker
          </Link>
          <motion.div
            animate={{ scale: 1 }}
            className="rounded-[1.75rem] border border-white bg-white/90 p-7 shadow-[0_24px_80px_-32px_rgba(16,43,43,0.25)] backdrop-blur-sm sm:p-9"
            initial={shouldReduceMotion ? false : { scale: 0.985 }}
            transition={{ delay: 0.18, duration: 0.55 }}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          >
            <div className="mb-8">
              <p className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-800">
                <span className="size-1.5 rounded-full bg-teal-600" />
                Secure account access
              </p>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                Welcome back
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Sign in to open your role-specific workspace.
              </p>
            </div>

            {error && <div className="mb-5"><ErrorMessage>{error}</ErrorMessage></div>}

            <form className="space-y-5" onSubmit={handleSubmit}>
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-slate-700">Email address</span>
                  <input
                    autoComplete="username"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={email}
                  />
                </label>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      autoComplete="current-password"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                      id="password"
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                    />
                    <button
                      aria-controls="password"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition hover:text-teal-700"
                      onClick={() => setShowPassword((visible) => !visible)}
                      type="button"
                    >
                      <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                        {showPassword && <path d="m3 3 18 18" />}
                      </svg>
                    </button>
                  </div>
                </div>
                <motion.button
                  className="flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={busy}
                  type="submit"
                  whileHover={shouldReduceMotion || busy ? undefined : { y: -1 }}
                  whileTap={shouldReduceMotion || busy ? undefined : { scale: 0.985 }}
                >
                  {busy ? "Signing in…" : "Sign in"}
                </motion.button>
            </form>
          </motion.div>
          <p className="mt-5 text-center text-xs text-slate-500">
            New patient?{" "}
            <Link className="font-semibold text-teal-800 hover:text-teal-950" href="/register">
              Create an account
            </Link>
          </p>
        </div>
      </motion.section>
    </main>
  );
}
