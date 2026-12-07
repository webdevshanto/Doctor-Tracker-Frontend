"use client";

import { useEffect, useState, type FormEvent } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "@/components/Feedback";
import { Reveal } from "@/components/Reveal";
import { WorkspaceLayout } from "@/components/WorkspaceLayout";
import { apiRequest } from "@/lib/api";
import type { ApiEnvelope, Doctor, Patient } from "@/lib/types";

interface PatientProfile extends Patient {
  doctorId: Pick<Doctor, "_id" | "name" | "specialization" | "hospital"> | null;
}

interface ProfileForm {
  name: string;
  age: string;
  phone: string;
}

export default function PatientWorkspacePage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [form, setForm] = useState<ProfileForm>({ name: "", age: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<ApiEnvelope<PatientProfile>>("/patients/me")
      .then(({ data }) => {
        if (!active) return;
        setProfile(data);
        setForm({
          name: data.name,
          age: data.age === undefined ? "" : String(data.age),
          phone: data.phone ?? "",
        });
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load your profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    if (profile?.age !== undefined && !form.age) {
      setError("Age cannot be cleared here. Enter an age to keep or update it.");
      setSaving(false);
      return;
    }
    if (profile?.phone && !form.phone) {
      setError("Phone cannot be cleared here. Enter a phone number to keep or update it.");
      setSaving(false);
      return;
    }

    const changes = {
      name: form.name,
      ...(form.age ? { age: Number(form.age) } : {}),
      ...(form.phone ? { phone: form.phone } : {}),
    };

    try {
      const response = await apiRequest<ApiEnvelope<PatientProfile>>("/patients/me", {
        method: "PATCH",
        body: JSON.stringify(changes),
      });
      setProfile(response.data);
      setForm({
        name: response.data.name,
        age: response.data.age === undefined ? "" : String(response.data.age),
        phone: response.data.phone ?? "",
      });
      setNotice("Your profile has been updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <WorkspaceLayout role="patient">
      <Reveal>
        <div className="mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">Patient workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-slate-950">My profile</h1>
          <p className="mt-2 text-sm text-slate-500">View your care details and keep your contact information up to date.</p>
        </div>
      </Reveal>
      {error && <div className="mb-4"><ErrorMessage>{error}</ErrorMessage></div>}
      {notice && <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}

      {loading ? (
        <section className="rounded-[1.5rem] border border-white bg-white/90 shadow-sm"><LoadingState label="Loading your profile…" /></section>
      ) : profile ? (
        <Reveal delay={0.12}>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-[1.5rem] border border-white bg-white/90 p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-7">
            <h2 className="text-base font-semibold text-slate-900">Personal details</h2>
            <p className="mt-1 text-xs text-slate-500">Your email is used to sign in and cannot be changed here.</p>
            <form className="mt-5 space-y-4" onSubmit={saveProfile}>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Full name</span>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                  maxLength={120}
                  minLength={2}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  required
                  value={form.name}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Email address</span>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                  readOnly
                  value={profile.email ?? ""}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">Age</span>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                    max={120}
                    min={0}
                    onChange={(event) => setForm((current) => ({ ...current, age: event.target.value }))}
                    step={1}
                    type="number"
                    value={form.age}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">Phone</span>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                    maxLength={30}
                    minLength={5}
                    onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                    value={form.phone}
                  />
                </label>
              </div>
              <button
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving…" : "Save profile"}
              </button>
            </form>
            </section>

            <section className="rounded-[1.5rem] border border-white bg-white/90 p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-7">
            <h2 className="text-base font-semibold text-slate-900">Assigned doctor</h2>
            <p className="mt-1 text-xs text-slate-500">Your doctor and care information.</p>
            {profile.doctorId ? (
              <div className="mt-5 rounded-2xl bg-teal-50/70 p-4">
                <p className="text-sm font-semibold text-slate-900">{profile.doctorId.name}</p>
                <p className="mt-1 text-xs text-teal-800">{profile.doctorId.specialization}</p>
                <p className="mt-3 text-xs text-slate-600">{profile.doctorId.hospital}</p>
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  title="No doctor assigned yet"
                  description="Your care team can assign a doctor to your record."
                />
              </div>
            )}
            {profile.condition && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Condition</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{profile.condition}</p>
              </div>
            )}
            </section>
          </div>
        </Reveal>
      ) : null}
    </WorkspaceLayout>
  );
}
