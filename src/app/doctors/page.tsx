"use client";

// Provides doctor profile management, search filters, and server-backed pagination.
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
  DoctorInput,
  ListResponse,
  Pagination as PaginationInfo,
  TemporaryCredentials as Credentials,
} from "@/lib/types";

const emptyDoctor: DoctorInput = {
  name: "",
  specialization: "",
  hospital: "",
  phone: "",
  email: "",
};

interface DoctorFilters {
  search: string;
  specialization: string;
  hospital: string;
  startDate: string;
  endDate: string;
}

const emptyFilters: DoctorFilters = {
  search: "",
  specialization: "",
  hospital: "",
  startDate: "",
  endDate: "",
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [form, setForm] = useState<DoctorInput>(emptyDoctor);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [temporaryCredentials, setTemporaryCredentials] = useState<Credentials | null>(null);

  useEffect(() => {
    let active = true;
    const query = queryString({ page, limit: 10, ...appliedFilters });
    apiRequest<ListResponse<Doctor>>(`/doctors${query}`)
      .then((response) => {
        if (!active) return;
        setError("");
        setDoctors(response.data);
        setPagination(response.pagination);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load doctors.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, appliedFilters, refreshKey]);

  function startCreate() {
    setEditing(null);
    setForm(emptyDoctor);
    setFormOpen(true);
    setTemporaryCredentials(null);
    setError("");
    setNotice("");
  }

  function startEdit(doctor: Doctor) {
    setEditing(doctor);
    setForm({
      name: doctor.name,
      specialization: doctor.specialization,
      hospital: doctor.hospital,
      phone: doctor.phone,
      email: doctor.email,
    });
    setFormOpen(true);
    setTemporaryCredentials(null);
    setError("");
    setNotice("");
  }

  async function submitDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setTemporaryCredentials(null);
    try {
      let credentials: Credentials | null = null;
      if (editing) {
        await apiRequest<ApiEnvelope<Doctor>>(`/doctors/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
      } else {
        const response = await apiRequest<
          ApiEnvelope<Doctor & { temporaryPassword: string }>
        >("/doctors", {
          method: "POST",
          body: JSON.stringify(form),
        });
        credentials = {
          email: response.data.email,
          temporaryPassword: response.data.temporaryPassword,
        };
      }
      setFormOpen(false);
      setEditing(null);
      setForm(emptyDoctor);
      setNotice(editing ? "Doctor details updated." : "Doctor added successfully.");
      setTemporaryCredentials(credentials);
      setLoading(true);
      setPage(1);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save doctor.");
    } finally {
      setSaving(false);
    }
  }

  async function removeDoctor(doctor: Doctor) {
    if (!window.confirm(`Delete Dr. ${doctor.name}? A doctor with patients cannot be deleted.`)) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/doctors/${doctor._id}`, { method: "DELETE" });
      setNotice("Doctor deleted.");
      setLoading(true);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete doctor.");
    }
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedFilters(filters);
    setNotice("");
  }

  function changePage(nextPage: number) {
    setLoading(true);
    setPage(nextPage);
  }

  const updateForm = (key: keyof DoctorInput, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <WorkspaceLayout>
      <Reveal>
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-800 shadow-sm shadow-teal-900/[0.03]">
            <span className="size-1.5 rounded-full bg-teal-600" />
            Directory
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-slate-950 sm:text-[2.15rem]">Doctors</h1>
          <p className="mt-2 text-sm text-slate-500">Manage doctor profiles and their connected patients.</p>
          </div>
          <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white bg-white/80 px-4 py-2.5 shadow-sm ring-1 ring-slate-200/60">
            <span className="text-lg font-semibold leading-none text-slate-900">{pagination?.total ?? doctors.length}</span>
            <span className="ml-2 text-[11px] font-medium text-slate-500">in directory</span>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-xl bg-[#173e36] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/10 transition hover:-translate-y-0.5 hover:bg-teal-800"
            onClick={startCreate}
            type="button"
          >
            <span className="grid size-5 place-items-center rounded-md bg-white/15 text-base leading-none">+</span>
            Add doctor
          </button>
          </div>
        </div>
      </Reveal>

      {notice && <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      {error && <div className="mb-4"><ErrorMessage>{error}</ErrorMessage></div>}
      {temporaryCredentials && (
        <TemporaryCredentials
          credentials={temporaryCredentials}
          onDismiss={() => setTemporaryCredentials(null)}
        />
      )}

      {formOpen && (
        <Reveal delay={0.06}>
          <form className="mb-5 rounded-[1.5rem] border border-white bg-white/90 p-5 shadow-[0_12px_36px_-26px_rgba(15,23,42,0.3)] ring-1 ring-slate-200/70 backdrop-blur-sm" onSubmit={submitDoctor}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">{editing ? "Edit doctor" : "Add a doctor"}</h2>
              <p className="mt-1 text-xs text-slate-500">Enter the doctor’s contact and practice details.</p>
            </div>
            <button className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800" onClick={() => setFormOpen(false)} type="button">
              Close
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {([
              ["name", "Full name", "Dr. Amina Rahman"],
              ["specialization", "Specialization", "Cardiology"],
              ["hospital", "Hospital", "City Medical Centre"],
              ["phone", "Phone", "+880 1XXX-XXXXXX"],
              ["email", "Email", "doctor@example.com"],
            ] as const).map(([key, label, placeholder]) => (
              <label className="block" key={key}>
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
                <input
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10"
                  onChange={(event) => updateForm(key, event.target.value)}
                  placeholder={placeholder}
                  required
                  type={key === "email" ? "email" : "text"}
                  value={form[key]}
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <button className="rounded-xl border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:border-teal-800 hover:bg-teal-800 hover:shadow-md disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none" disabled={saving} type="submit">
              {saving ? "Saving…" : editing ? "Save changes" : "Create doctor"}
            </button>
          </div>
          </form>
        </Reveal>
      )}

      <Reveal delay={0.12}>
        <form className="mb-5 grid gap-3 rounded-[1.5rem] border border-white bg-white/75 p-4 shadow-[0_12px_36px_-28px_rgba(15,23,42,0.3)] ring-1 ring-slate-200/70 backdrop-blur-sm sm:grid-cols-2 xl:grid-cols-6" onSubmit={applyFilters}>
        <div className="flex items-center justify-between sm:col-span-2 xl:col-span-6">
          <div>
            <p className="text-xs font-semibold text-slate-800">Refine directory</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Search and filter doctor profiles</p>
          </div>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-teal-800">Search & filters</span>
        </div>
        <label className="sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search doctors</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search name or hospital" value={filters.search} />
        </label>
        <label>
          <span className="sr-only">Specialization</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, specialization: event.target.value })} placeholder="Specialization" value={filters.specialization} />
        </label>
        <label>
          <span className="sr-only">Hospital</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, hospital: event.target.value })} placeholder="Hospital" value={filters.hospital} />
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-semibold text-slate-500">Created from</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, startDate: event.target.value })} type="date" value={filters.startDate} />
        </label>
        <div className="flex items-end gap-2">
          <label className="min-w-0 flex-1">
            <span className="mb-1 block text-[10px] font-semibold text-slate-500">Created to</span>
            <input className="w-full rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, endDate: event.target.value })} type="date" value={filters.endDate} />
          </label>
          <button className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-900" type="submit">Apply</button>
        </div>
        </form>
      </Reveal>

      <Reveal delay={0.18}>
        <section className="overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-[0_16px_44px_-32px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/70">
        {loading ? <LoadingState /> : doctors.length === 0 ? (
          <EmptyState title="No doctors found" description="Add a doctor or adjust your search and filters." />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-xs font-semibold text-slate-800">Doctor profiles</h2>
                <p className="mt-0.5 text-[11px] text-slate-500">Contact details and linked patient lists</p>
              </div>
              <span className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-600">{pagination?.total ?? doctors.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Doctor</th>
                    <th className="px-5 py-3.5 font-semibold">Specialization</th>
                    <th className="px-5 py-3.5 font-semibold">Hospital</th>
                    <th className="px-5 py-3.5 font-semibold">Contact</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctors.map((doctor) => (
                    <tr className="transition-colors hover:bg-teal-50/35" key={doctor._id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-50 to-emerald-100 text-sm font-bold text-teal-800 ring-1 ring-teal-900/[0.04]">{doctor.name.split(/\s+/).slice(-1)[0]?.slice(0, 1).toUpperCase()}</span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{doctor.name}</p>
                            <p className="mt-1 truncate text-xs text-slate-500">{doctor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">{doctor.specialization}</td>
                      <td className="px-5 py-4 text-sm text-slate-600">{doctor.hospital}</td>
                      <td className="px-5 py-4 text-sm text-slate-600">{doctor.phone}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link className="rounded-lg bg-teal-50 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 transition hover:bg-teal-100" href={`/doctors/${doctor._id}`}>Patients</Link>
                          <button className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-teal-200 hover:bg-teal-50/50" onClick={() => startEdit(doctor)} type="button">Edit</button>
                          <button className="rounded-lg border border-red-100 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-50" onClick={() => void removeDoctor(doctor)} type="button">Delete</button>
                        </div>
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
    </WorkspaceLayout>
  );
}
