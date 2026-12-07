"use client";

// Displays a doctor profile and manages its linked patient records.
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "@/components/Feedback";
import { Pagination } from "@/components/Pagination";
import { Reveal } from "@/components/Reveal";
import { TemporaryCredentials } from "@/components/TemporaryCredentials";
import { WorkspaceLayout } from "@/components/WorkspaceLayout";
import { apiRequest, queryString } from "@/lib/api";
import type {
  ApiEnvelope,
  Doctor,
  ListResponse,
  Pagination as PaginationInfo,
  Patient,
  TemporaryCredentials as Credentials,
} from "@/lib/types";

interface DoctorResponse {
  data: Doctor;
}

interface PatientDraft {
  name: string;
  condition: string;
  age: string;
  phone: string;
  email: string;
}

const emptyDraft: PatientDraft = {
  name: "",
  condition: "",
  age: "",
  phone: "",
  email: "",
};

export function DoctorDetailsClient({ id }: { id: string }) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");
  const [draft, setDraft] = useState(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [temporaryCredentials, setTemporaryCredentials] = useState<Credentials | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<DoctorResponse>(`/doctors/${id}`),
      apiRequest<ListResponse<Patient>>(
        `/doctors/${id}/patients${queryString({
          page,
          limit: 10,
          search: appliedSearch,
          startDate: appliedStartDate,
          endDate: appliedEndDate,
        })}`,
      ),
    ])
      .then(([doctorResponse, patientResponse]) => {
        if (!active) return;
        setError("");
        setDoctor(doctorResponse.data);
        setPatients(patientResponse.data);
        setPagination(patientResponse.pagination);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load doctor details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, page, appliedSearch, appliedStartDate, appliedEndDate, refreshKey]);

  async function addPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/doctors/${id}/patients`, {
        method: "POST",
        body: JSON.stringify({
          name: draft.name,
          condition: draft.condition,
          ...(draft.age ? { age: Number(draft.age) } : {}),
          ...(draft.phone ? { phone: draft.phone } : {}),
          ...(draft.email ? { email: draft.email } : {}),
        }),
      });
      setDraft(emptyDraft);
      setFormOpen(false);
      setNotice("Patient added to this doctor's list.");
      setLoading(true);
      setPage(1);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add patient.");
    } finally {
      setSaving(false);
    }
  }

  async function removePatient(patient: Patient) {
    if (!window.confirm(`Remove ${patient.name} from this doctor's patient list?`)) return;
    setError("");
    try {
      await apiRequest(`/doctors/${id}/patients/${patient._id}`, { method: "DELETE" });
      setNotice("Patient removed from the list.");
      setLoading(true);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove patient.");
    }
  }

  async function provisionDoctorAccount() {
    setError("");
    setNotice("");
    setTemporaryCredentials(null);
    setAccountBusy(true);
    try {
      const response = await apiRequest<
        ApiEnvelope<Credentials & { doctorId: string }>
      >(`/doctors/${id}/account`, { method: "POST" });
      setTemporaryCredentials({
        email: response.data.email,
        temporaryPassword: response.data.temporaryPassword,
      });
      setNotice("Doctor account created.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create the doctor account.");
    } finally {
      setAccountBusy(false);
    }
  }

  async function resetDoctorAccountPassword() {
    if (!window.confirm("Reset this doctor's password? Their current sign-in will stop working.")) return;
    setError("");
    setNotice("");
    setTemporaryCredentials(null);
    setAccountBusy(true);
    try {
      const response = await apiRequest<
        ApiEnvelope<Credentials & { doctorId: string }>
      >(`/doctors/${id}/account/reset`, { method: "POST" });
      setTemporaryCredentials({
        email: response.data.email,
        temporaryPassword: response.data.temporaryPassword,
      });
      setNotice("Doctor password reset. The doctor must choose a new password at sign-in.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reset the doctor password.");
    } finally {
      setAccountBusy(false);
    }
  }

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (startDate && endDate && startDate > endDate) {
      setError("Start date must be on or before the end date.");
      return;
    }
    setError("");
    setLoading(true);
    setPage(1);
    setAppliedSearch(search);
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  }

  function changePage(nextPage: number) {
    setLoading(true);
    setPage(nextPage);
  }

  return (
    <WorkspaceLayout>
      <Link className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-teal-800" href="/doctors">
        <span aria-hidden="true">←</span> Back to doctors
      </Link>

      {error && <div className="mb-4"><ErrorMessage>{error}</ErrorMessage></div>}
      {notice && <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      {temporaryCredentials && (
        <TemporaryCredentials
          credentials={temporaryCredentials}
          onDismiss={() => setTemporaryCredentials(null)}
        />
      )}

      {loading && !doctor ? (
        <section className="rounded-[1.5rem] border border-white bg-white/90 shadow-sm ring-1 ring-slate-200/70"><LoadingState label="Loading doctor profile…" /></section>
      ) : doctor ? (
        <>
          <Reveal>
            <section className="relative isolate mb-7 overflow-hidden rounded-[1.8rem] bg-[linear-gradient(118deg,#16332f_0%,#1b5147_62%,#347b66_100%)] p-5 text-white shadow-[0_24px_70px_-35px_rgba(22,51,47,0.62)] sm:p-7">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 -z-10 size-80 rounded-full border border-white/[0.08]" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-20 -z-10 size-56 rounded-full border border-white/[0.08]" />
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[0.12] text-lg font-bold text-teal-100 shadow-inner shadow-white/[0.05]">
                  {doctor.name.split(/\s+/).slice(-1)[0]?.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-teal-100">
                    <span className="size-1.5 rounded-full bg-teal-300" />
                    Doctor profile
                  </p>
                  <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">{doctor.name}</h1>
                  <p className="mt-1 text-sm text-teal-50/70">{doctor.specialization} <span className="mx-1.5 text-white/30">/</span> {doctor.hospital}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-lg border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-teal-50/80">{doctor.email}</span>
                    <span className="rounded-lg border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-teal-50/80">{doctor.phone}</span>
                  </div>
                </div>
              </div>
              <div className="min-w-32 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-4 backdrop-blur-md sm:text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-100/70">Linked patients</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight">{pagination?.total ?? 0}</p>
                <p className="mt-1 text-[10px] text-teal-50/55">Care records</p>
              </div>
            </div>
            </section>
          </Reveal>

          <Reveal delay={0.1}>
            <section className="mb-6 flex flex-col justify-between gap-4 rounded-[1.4rem] border border-white bg-white/90 p-5 shadow-sm ring-1 ring-slate-200/70 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Doctor account access</h2>
              <p className="mt-1 text-xs text-slate-500">Create a login for an unlinked profile or reset existing credentials.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-900 transition hover:bg-teal-100 disabled:opacity-60"
                disabled={accountBusy}
                onClick={() => void provisionDoctorAccount()}
                type="button"
              >
                Create account
              </button>
              <button
                className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
                disabled={accountBusy}
                onClick={() => void resetDoctorAccountPassword()}
                type="button"
              >
                Reset password
              </button>
            </div>
            </section>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">Care team</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Patient list</h2>
              <p className="mt-1 text-xs text-slate-500">Patients assigned to {doctor.name}.</p>
            </div>
            <button
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#173e36] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/10 transition hover:-translate-y-0.5 hover:bg-teal-800"
              onClick={() => {
                setDraft(emptyDraft);
                setFormOpen((open) => !open);
              }}
              type="button"
            >
              <span className="grid size-5 place-items-center rounded-md bg-white/15 text-base leading-none">+</span>
              Add patient
            </button>
            </div>
          </Reveal>

          {formOpen && (
            <Reveal delay={0.18}>
              <form className="mb-5 rounded-[1.5rem] border border-white bg-white/90 p-5 shadow-[0_12px_36px_-26px_rgba(15,23,42,0.3)] ring-1 ring-slate-200/70" onSubmit={addPatient}>
              <h3 className="mb-4 text-sm font-semibold text-slate-900">Add patient to this doctor</h3>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {([
                  ["name", "Patient name", "text"],
                  ["condition", "Condition", "text"],
                  ["age", "Age", "number"],
                  ["phone", "Phone (optional)", "tel"],
                  ["email", "Email (optional)", "email"],
                ] as const).map(([key, label, type]) => (
                  <label key={key}>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
                    <input
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10"
                      max={type === "number" ? 120 : undefined}
                      min={type === "number" ? 0 : undefined}
                      onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                      required={key === "name" || key === "condition"}
                      step={type === "number" ? 1 : undefined}
                      type={type}
                      value={draft[key]}
                    />
                  </label>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60" disabled={saving} type="submit">
                  {saving ? "Saving…" : "Add patient"}
                </button>
              </div>
              </form>
            </Reveal>
          )}

          <Reveal delay={0.22}>
            <form className="mb-4 grid gap-2 rounded-[1.35rem] border border-white bg-white/75 p-3 shadow-sm ring-1 ring-slate-200/70 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1.5fr)_1fr_1fr_auto]" onSubmit={applySearch}>
            <input
              className="w-full max-w-sm rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this doctor's patients"
              value={search}
            />
            <label>
              <span className="sr-only">Patients from date</span>
              <input
                className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                onChange={(event) => setStartDate(event.target.value)}
                type="date"
                value={startDate}
              />
            </label>
            <label>
              <span className="sr-only">Patients to date</span>
              <input
                className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
                onChange={(event) => setEndDate(event.target.value)}
                type="date"
                value={endDate}
              />
            </label>
            <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-900" type="submit">Apply filters</button>
            </form>
          </Reveal>

          <Reveal delay={0.26}>
            <section className="overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-[0_16px_44px_-32px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/70">
            {loading ? <LoadingState /> : patients.length === 0 ? (
              <EmptyState title="No patients in this list" description="Add a patient or try a different search." />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left">
                    <thead className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5 font-semibold">Patient</th>
                        <th className="px-5 py-3.5 font-semibold">Condition</th>
                        <th className="px-5 py-3.5 font-semibold">Added</th>
                        <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients.map((patient) => (
                        <tr className="transition-colors hover:bg-teal-50/35" key={patient._id}>
                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold text-slate-900">{patient.name}</p>
                            <p className="mt-1 text-xs text-slate-500">{patient.age !== undefined ? `${patient.age} years` : "Age not provided"}{patient.phone ? ` · ${patient.phone}` : ""}</p>
                          </td>
                          <td className="px-5 py-4"><span className="rounded-full border border-amber-100 bg-amber-50/80 px-2.5 py-1 text-xs font-medium text-amber-800">{patient.condition}</span></td>
                          <td className="px-5 py-4 text-xs text-slate-500">{new Date(patient.createdAt).toLocaleDateString()}</td>
                          <td className="px-5 py-4 text-right">
                            <button className="rounded-lg border border-red-100 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-50" onClick={() => void removePatient(patient)} type="button">Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {pagination && <Pagination onPageChange={changePage} pagination={pagination} />}
              </>
            )}
            </section>
          </Reveal>
        </>
      ) : null}
    </WorkspaceLayout>
  );
}
