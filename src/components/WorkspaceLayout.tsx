"use client";

// Verifies the active session and provides authenticated workspace navigation.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { roleHomePath } from "@/lib/auth";
import type { ApiEnvelope, AuthUser, UserRole } from "@/lib/types";

const navigationByRole: Record<UserRole, Array<{ href: string; label: string; icon: string }>> = {
  admin: [
    { href: "/dashboard", label: "Overview", icon: "overview" },
    { href: "/doctors", label: "Doctors", icon: "doctors" },
    { href: "/patients", label: "Patients", icon: "patients" },
  ],
  doctor: [{ href: "/doctor", label: "My patients", icon: "patients" }],
  patient: [{ href: "/patient", label: "My profile", icon: "patients" }],
};

const roleLabels: Record<UserRole, string> = {
  admin: "Admin workspace",
  doctor: "Doctor workspace",
  patient: "Patient workspace",
};

function NavigationIcon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    overview: (
      <>
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-5 5" />
      </>
    ),
    doctors: (
      <>
        <path d="M8 3v3m8-3v3" />
        <path d="M5 8h14" />
        <path d="M6 4h12a2 2 0 0 1 2 2v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2Z" />
        <path d="M12 12v5m-2.5-2.5h5" />
      </>
    ),
    patients: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="size-[18px] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

export function WorkspaceLayout({
  children,
  role = "admin",
}: {
  children: ReactNode;
  role?: UserRole;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const navigation = navigationByRole[role];

  useEffect(() => {
    let active = true;
    apiRequest<ApiEnvelope<{ user: AuthUser }>>("/auth/me")
      .then(({ data }) => {
        if (!active) return;
        if (data.user.mustChangePassword) {
          setRedirecting(true);
          router.replace("/change-password");
          return;
        }
        if (data.user.role !== role) {
          setRedirecting(true);
          router.replace(roleHomePath(data.user.role));
          return;
        }
        setUser(data.user);
        setSigningOut(false);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (cause instanceof ApiRequestError && cause.status === 401) {
          setRedirecting(true);
          router.replace("/login");
          return;
        }
        setError(cause instanceof Error ? cause.message : "Unable to verify your session.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [role, router]);

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      setSigningOut(false);
      router.replace("/login");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign out.");
      setSigningOut(false);
    }
  }

  if (checking || redirecting) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f6f1]">
        <div className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 px-5 py-4 shadow-xl shadow-slate-900/5">
          <span className="size-2 animate-pulse rounded-full bg-teal-600" />
          <p className="text-sm font-medium text-slate-600">Checking secure session…</p>
        </div>
      </main>
    );
  }

  if (error && !user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f6f1] p-6">
        <div className="max-w-md rounded-[1.75rem] border border-red-100 bg-white p-8 text-center shadow-2xl shadow-slate-900/10">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-red-50 text-lg font-semibold text-red-600">!</span>
          <p className="mt-4 font-semibold text-slate-900">Could not load your workspace</p>
          <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
          <button
            className="mt-6 rounded-xl bg-[#173e36] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            onClick={() => window.location.reload()}
            type="button"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[17rem] flex-col overflow-y-auto bg-[#16332f] px-5 py-7 text-white lg:flex">
        <Link className="flex items-center gap-3 px-2" href={roleHomePath(role)}>
          <span className="grid size-11 place-items-center rounded-2xl bg-teal-300 text-xl font-bold text-[#16332f] shadow-lg shadow-teal-950/20">+</span>
          <span>
            <span className="block text-[15px] font-semibold tracking-tight">Doctor Tracker</span>
            <span className="mt-0.5 block text-[11px] text-teal-100/55">Care, clearly organized</span>
          </span>
        </Link>

        <div className="mt-12 px-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-100/40">Workspace</p>
        </div>
        <nav aria-label="Workspace navigation" className="mt-3 space-y-1.5">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-white/[0.11] text-white shadow-inner shadow-white/[0.03]"
                    : "text-teal-50/65 hover:bg-white/[0.06] hover:text-white"
                }`}
                href={item.href}
                key={item.href}
              >
                {active && <motion.span layoutId="active-workspace-nav" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-teal-300" />}
                <span className={`grid size-9 place-items-center rounded-xl transition-colors ${active ? "bg-teal-300/15 text-teal-200" : "bg-white/[0.05] text-teal-50/55 group-hover:text-teal-100"}`}>
                  <NavigationIcon name={item.icon} />
                </span>
                {item.label}
                {active && <span className="ml-auto size-1.5 rounded-full bg-teal-300 shadow-[0_0_12px_2px_rgba(94,234,212,0.35)]" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-8">
          <div className="rounded-[1.4rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-4">
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_2px_rgba(110,231,183,0.3)]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-teal-100/75">Secure workspace</span>
            </div>
            <p className="mt-3 text-xs font-medium text-white">Care, clearly organized</p>
            <p className="mt-1 text-[11px] leading-5 text-teal-100/50">Doctor profiles and patient records, connected in one place.</p>
          </div>
          <p className="mt-5 px-1 text-[10px] text-teal-100/30">
            DOCTOR TRACKER · {roleLabels[role].toUpperCase()}
          </p>
        </div>
      </aside>

      <div className="lg:pl-[17rem]">
        <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-[#fbfcf7]/90 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link className="flex items-center gap-2 lg:hidden" href={roleHomePath(role)}>
                <span className="grid size-9 place-items-center rounded-xl bg-[#173e36] text-lg font-bold text-teal-200">+</span>
                <span className="text-sm font-semibold tracking-tight">Doctor Tracker</span>
              </Link>
              <div className="hidden lg:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-slate-400">{roleLabels[role]}</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">{navigation.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label ?? "Doctor profile"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/80 py-1.5 pl-1.5 pr-3 sm:flex">
                <span className="grid size-7 place-items-center rounded-full bg-teal-100 text-[11px] font-bold uppercase text-teal-900">{user?.email.slice(0, 1)}</span>
                <span className="max-w-48 truncate text-xs font-medium text-slate-600">{user?.email}</span>
              </div>
              <Link
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-teal-200 hover:text-teal-800"
                href="/change-password"
              >
                Change password
              </Link>
              <button
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm shadow-slate-900/[0.02] transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={signingOut}
                onClick={signOut}
                type="button"
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </div>
          <nav aria-label="Workspace navigation" className="mx-auto mt-4 flex max-w-7xl gap-2 overflow-x-auto pb-0.5 lg:hidden">
            {navigation.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    active ? "bg-[#173e36] text-white shadow-md shadow-teal-950/10" : "border border-slate-200/80 bg-white/70 text-slate-500 hover:bg-white"
                  }`}
                  href={item.href}
                  key={item.href}
                >
                  <NavigationIcon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {error && (
            <p className="mt-3 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}
        </header>
        <motion.main
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-9"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          key={pathname}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
