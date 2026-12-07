"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { roleHomePath } from "@/lib/auth";
import type { AuthUser, ApiEnvelope } from "@/lib/types";

type SessionState =
  | { status: "checking" }
  | { status: "authenticated"; user: AuthUser }
  | { status: "anonymous" }
  | { status: "error"; message: string };

const HomeSessionContext = createContext<SessionState>({ status: "checking" });

export function HomeSessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<SessionState>({ status: "checking" });

  useEffect(() => {
    let active = true;

    function checkSession() {
      apiRequest<ApiEnvelope<{ user: AuthUser }>>("/auth/me")
        .then(({ data }) => {
          if (active) setSession({ status: "authenticated", user: data.user });
        })
        .catch((cause: unknown) => {
          if (!active) return;

          if (cause instanceof ApiRequestError && cause.status === 401) {
            setSession({ status: "anonymous" });
            return;
          }

          setSession({
            status: "error",
            message: cause instanceof Error ? cause.message : "Unable to verify your session.",
          });
        });
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      setSession({ status: "checking" });
      checkSession();
    }

    checkSession();
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      active = false;
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [pathname]);

  return <HomeSessionContext.Provider value={session}>{children}</HomeSessionContext.Provider>;
}

export function HomeSessionLink({
  className,
  anonymousLabel,
  authenticatedLabel,
}: {
  className: string;
  anonymousLabel: string;
  authenticatedLabel: string;
}) {
  const session = useContext(HomeSessionContext);

  if (session.status === "checking") {
    return (
      <span aria-live="polite" className={className} role="status">
        <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-current opacity-50" />
        Checking…
      </span>
    );
  }

  const authenticated = session.status === "authenticated";
  const unavailable = session.status === "error";
  const label = unavailable
    ? "Session unavailable"
    : authenticated
      ? authenticatedLabel
      : anonymousLabel;
  const errorMessage = unavailable ? session.message : undefined;

  return (
    <Link
      aria-label={errorMessage ? `Session check failed: ${errorMessage}. Open sign in.` : undefined}
      className={className}
      href={
        authenticated
          ? session.user.mustChangePassword
            ? "/change-password"
            : roleHomePath(session.user.role)
          : "/login"
      }
      title={errorMessage}
    >
      {label}
      <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </Link>
  );
}
