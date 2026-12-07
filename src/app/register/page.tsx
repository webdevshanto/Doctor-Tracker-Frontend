"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { AuthPageShell } from "@/components/AuthPageShell";
import { ErrorMessage } from "@/components/Feedback";
import { PasswordInput } from "@/components/PasswordInput";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          ...(age ? { age: Number(age) } : {}),
          ...(phone ? { phone } : {}),
        }),
      });
      setPassword("");
      setRegistered(true);
    } catch (cause) {
      setError(
        cause instanceof ApiRequestError || cause instanceof Error
          ? cause.message
          : "Unable to create your account.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthPageShell>
      <section className="w-full rounded-[1.75rem] border border-white bg-white/90 p-7 shadow-[0_24px_80px_-32px_rgba(16,43,43,0.25)] sm:p-9">
        <p className="mt-8 inline-flex rounded-full bg-teal-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-800">
          Patient access
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Register to view and update your patient profile.
        </p>

        {error && <div className="mt-5"><ErrorMessage>{error}</ErrorMessage></div>}
        {registered ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">
            <p className="font-semibold">Account created.</p>
            <p className="mt-1">Sign in with your email and password to continue.</p>
            <Link className="mt-4 inline-flex rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900" href="/login">
              Go to sign in
            </Link>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submitRegistration}>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Full name</span>
              <input
                autoComplete="name"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                maxLength={120}
                minLength={2}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Email address</span>
              <input
                autoComplete="email"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Password</span>
              <PasswordInput
                autoComplete="new-password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                maxLength={128}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                value={password}
              />
              <span className="mt-1 block text-[11px] text-slate-500">At least 8 characters.</span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Age (optional)</span>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                  max={120}
                  min={0}
                  onChange={(event) => setAge(event.target.value)}
                  step={1}
                  type="number"
                  value={age}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Phone (optional)</span>
                <input
                  autoComplete="tel"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                  minLength={5}
                  maxLength={30}
                  onChange={(event) => setPhone(event.target.value)}
                  value={phone}
                />
              </label>
            </div>
            <button
              className="w-full rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={busy}
              type="submit"
            >
              {busy ? "Creating account…" : "Create patient account"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Already registered?{" "}
          <Link className="font-semibold text-teal-800 hover:text-teal-950" href="/login">
            Sign in
          </Link>
        </p>
      </section>
    </AuthPageShell>
  );
}
