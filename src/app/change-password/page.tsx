"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { roleHomePath } from "@/lib/auth";
import { AuthPageShell } from "@/components/AuthPageShell";
import { ErrorMessage } from "@/components/Feedback";
import type { ApiEnvelope, AuthUser } from "@/lib/types";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [checking, setChecking] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<ApiEnvelope<{ user: AuthUser }>>("/auth/me")
      .then(({ data }) => {
        if (!active) return;
        setMustChangePassword(data.user.mustChangePassword);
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
  }, [router]);

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await apiRequest<ApiEnvelope<{ user: AuthUser }>>("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      router.replace(roleHomePath(response.data.user.role));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to change password.");
    } finally {
      setBusy(false);
    }
  }

  if (checking || redirecting) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f6f1] px-5">
        <p className="rounded-2xl bg-white px-5 py-4 text-sm text-slate-500 shadow-sm" role="status">
          Verifying your account…
        </p>
      </main>
    );
  }

  return (
    <AuthPageShell>
      <section className="w-full rounded-[1.75rem] border border-white bg-white/90 p-7 shadow-[0_24px_80px_-32px_rgba(16,43,43,0.25)] sm:p-9">
        <p className={`mt-8 inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] ${mustChangePassword ? "bg-amber-50 text-amber-800" : "bg-teal-50 text-teal-800"}`}>
          {mustChangePassword ? "Password update required" : "Account security"}
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
          Change your password
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {mustChangePassword
            ? "Your temporary password cannot be used to continue to the workspace."
            : "Enter your current password and choose a new one."}
        </p>
        {error && <div className="mt-5"><ErrorMessage>{error}</ErrorMessage></div>}
        <form className="mt-6 space-y-4" onSubmit={submitPassword}>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Current password</span>
            <input
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              type="password"
              value={currentPassword}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">New password</span>
            <input
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
              maxLength={128}
              minLength={8}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              type="password"
              value={newPassword}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Confirm new password</span>
            <input
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
              maxLength={128}
              minLength={8}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>
          <button
            className="w-full rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? "Updating password…" : "Update password"}
          </button>
        </form>
      </section>
    </AuthPageShell>
  );
}
