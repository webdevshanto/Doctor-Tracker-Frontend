"use client";

// Provides patient record management with doctor, condition, date, and text filters.
import { useEffect, useState, type FormEvent } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "@/components/Feedback";
import { Pagination } from "@/components/Pagination";
import { Reveal } from "@/components/Reveal";
import { WorkspaceLayout } from "@/components/WorkspaceLayout";
import { apiRequest, queryString } from "@/lib/api";
import type {
  ApiEnvelope,
  Doctor,
  ListResponse,
  Pagination as PaginationInfo,
  Patient,
  PatientInput,
} from "@/lib/types";

interface PatientFilters {
  search: string;
  condition: string;
  doctorId: string;
  startDate: string;
  endDate: string;
}

const emptyFilters: PatientFilters = {
  search: "",
  condition: "",
  doctorId: "",
  startDate: "",
  endDate: "",
};

interface PatientFormState {
  name: string;
  age: string;
  phone: string;
  email: string;
  condition: string;
  doctorId: string;
}

const emptyPatient: PatientFormState = {
  name: "",
  age: "",
  phone: "",
  email: "",
  condition: "",
  doctorId: "",
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [form, setForm] = useState<PatientFormState>(emptyPatient);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailPatient, setDetailPatient] = useState<Patient | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<ListResponse<Patient>>(`/patients${queryString({ page, limit: 10, ...appliedFilters })}`),
      apiRequest<ListResponse<Doctor>>("/doctors?page=1&limit=100"),
    ])
      .then(([patientResponse, doctorResponse]) => {
        if (!active) return;
        setError("");
        setPatients(patientResponse.data);
        setPagination(patientResponse.pagination);
        setDoctors(doctorResponse.data);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load patient records.");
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
    setForm(emptyPatient);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function startEdit(patient: Patient) {
    setEditing(patient);
    setForm({
      name: patient.name,
      age: patient.age === undefined ? "" : String(patient.age),
      phone: patient.phone ?? "",
      email: patient.email ?? "",
      condition: patient.condition ?? "",
      doctorId:
        patient.doctorId === null || patient.doctorId === undefined
          ? ""
          : typeof patient.doctorId === "string"
            ? patient.doctorId
            : patient.doctorId._id,
    });
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  async function submitPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const body: PatientInput = {
      name: form.name,
      condition: form.condition,
      doctorId: form.doctorId,
      ...(form.age ? { age: Number(form.age) } : {}),
      ...(form.phone ? { phone: form.phone } : {}),
      ...(form.email ? { email: form.email } : {}),
    };

    try {
      await apiRequest(
        editing ? `/patients/${editing._id}` : "/patients",
        {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify(body),
        },
      );
      setFormOpen(false);
      setEditing(null);
      setForm(emptyPatient);
      setNotice(editing ? "Patient details updated." : "Patient added successfully.");
      setLoading(true);
      setPage(1);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save patient.");
    } finally {
      setSaving(false);
    }
  }

  async function removePatient(patient: Patient) {
    if (!window.confirm(`Delete the patient record for ${patient.name}?`)) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/patients/${patient._id}`, { method: "DELETE" });
      setNotice("Patient record deleted.");
      setLoading(true);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete patient.");
    }
  }

  async function showPatientDetails(patient: Patient) {
    setDetailsOpen(true);
    setDetailPatient(null);
    setDetailError("");
    setDetailLoading(true);
    try {
      const response = await apiRequest<ApiEnvelope<Patient>>(`/patients/${patient._id}`);
      setDetailPatient(response.data);
    } catch (cause) {
      setDetailError(cause instanceof Error ? cause.message : "Unable to load patient details.");
    } finally {
      setDetailLoading(false);
    }
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedFilters(filters);
    setNotice("");
  }

  const updateForm = (key: keyof PatientFormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  function changePage(nextPage: number) {
    setLoading(true);
    setPage(nextPage);
  }

  return (
    <WorkspaceLayout>
      <Reveal>
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-800 shadow-sm shadow-teal-900/[0.03]">
            <span className="size-1.5 rounded-full bg-teal-600" />
            Care records
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-slate-950 sm:text-[2.15rem]">Patients</h1>
          <p className="mt-2 text-sm text-slate-500">Find, update, and organize patient records.</p>
          </div>
          <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white bg-white/80 px-4 py-2.5 shadow-sm ring-1 ring-slate-200/60">
            <span className="text-lg font-semibold leading-none text-slate-900">{pagination?.total ?? patients.length}</span>
            <span className="ml-2 text-[11px] font-medium text-slate-500">care records</span>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl bg-[#173e36] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/10 transition hover:-translate-y-0.5 hover:bg-teal-800" onClick={startCreate} type="button">
            <span className="grid size-5 place-items-center rounded-md bg-white/15 text-base leading-none">+</span>
            Add patient
          </button>
          </div>
        </div>
      </Reveal>

      {notice && <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      {error && <div className="mb-4"><ErrorMessage>{error}</ErrorMessage></div>}

      {formOpen && (
        <Reveal delay={0.06}>
          <form className="mb-5 rounded-[1.5rem] border border-white bg-white/90 p-5 shadow-[0_12px_36px_-26px_rgba(15,23,42,0.3)] ring-1 ring-slate-200/70 backdrop-blur-sm" onSubmit={submitPatient}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">{editing ? "Edit patient" : "Add a patient"}</h2>
              <p className="mt-1 text-xs text-slate-500">Choose the doctor responsible for this patient.</p>
            </div>
            <button className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800" onClick={() => setFormOpen(false)} type="button">Close</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Patient name</span>
              <input className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10" onChange={(event) => updateForm("name", event.target.value)} required value={form.name} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Condition</span>
              <input className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10" onChange={(event) => updateForm("condition", event.target.value)} placeholder="e.g. Hypertension" required value={form.condition} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Doctor</span>
              <select className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10" onChange={(event) => updateForm("doctorId", event.target.value)} required value={form.doctorId}>
                <option value="">Select a doctor</option>
                {doctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.name} · {doctor.specialization}</option>)}
              </select>
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Age</span>
              <input className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10" max="120" min="0" onChange={(event) => updateForm("age", event.target.value)} step="1" type="number" value={form.age} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Phone (optional)</span>
              <input className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10" onChange={(event) => updateForm("phone", event.target.value)} value={form.phone} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Email (optional)</span>
              <input className="w-full rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/10" onChange={(event) => updateForm("email", event.target.value)} type="email" value={form.email} />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button className="rounded-xl border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:border-teal-800 hover:bg-teal-800 hover:shadow-md disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none" disabled={saving || doctors.length === 0} type="submit">
              {saving ? "Saving…" : editing ? "Save changes" : "Create patient"}
            </button>
          </div>
          {doctors.length === 0 && !loading && <p className="mt-3 text-right text-xs text-amber-700">Add a doctor before creating a patient.</p>}
          </form>
        </Reveal>
      )}

      <Reveal delay={0.12}>
        <form className="mb-5 grid gap-3 rounded-[1.5rem] border border-white bg-white/75 p-4 shadow-[0_12px_36px_-28px_rgba(15,23,42,0.3)] ring-1 ring-slate-200/70 backdrop-blur-sm sm:grid-cols-2 xl:grid-cols-6" onSubmit={applyFilters}>
        <div className="flex items-center justify-between sm:col-span-2 xl:col-span-6">
          <div>
            <p className="text-xs font-semibold text-slate-800">Find a patient</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Narrow records by name, condition, doctor, or date</p>
          </div>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-teal-800">Search & filters</span>
        </div>
        <label className="sm:col-span-2 xl:col-span-2">
          <span className="sr-only">Search patients</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search patient name" value={filters.search} />
        </label>
        <label>
          <span className="sr-only">Filter by condition</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, condition: event.target.value })} placeholder="Condition" value={filters.condition} />
        </label>
        <label>
          <span className="sr-only">Filter by doctor</span>
          <select className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, doctorId: event.target.value })} value={filters.doctorId}>
            <option value="">All doctors</option>
            {doctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.name}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-semibold text-slate-500">From date</span>
          <input className="w-full rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, startDate: event.target.value })} type="date" value={filters.startDate} />
        </label>
        <div className="flex items-end gap-2">
          <label className="min-w-0 flex-1">
            <span className="mb-1 block text-[10px] font-semibold text-slate-500">To date</span>
            <input className="w-full rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" onChange={(event) => setFilters({ ...filters, endDate: event.target.value })} type="date" value={filters.endDate} />
          </label>
          <button className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-900" type="submit">Apply</button>
        </div>
        </form>
      </Reveal>

      <Reveal delay={0.18}>
        <section className="overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-[0_16px_44px_-32px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/70">
        {loading ? <LoadingState /> : patients.length === 0 ? (
          <EmptyState title="No patients found" description="Add a patient or adjust your search and filters." />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-xs font-semibold text-slate-800">Patient records</h2>
                <p className="mt-0.5 text-[11px] text-slate-500">Care details and assigned doctors</p>
              </div>
              <span className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-600">{pagination?.total ?? patients.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Patient</th>
                    <th className="px-5 py-3.5 font-semibold">Condition</th>
                    <th className="px-5 py-3.5 font-semibold">Doctor</th>
                    <th className="px-5 py-3.5 font-semibold">Added</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patients.map((patient) => {
                    const doctor = typeof patient.doctorId === "string" ? null : patient.doctorId;
                    return (
                      <tr className="transition-colors hover:bg-teal-50/35" key={patient._id}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-50 to-cyan-100 text-sm font-bold text-sky-800 ring-1 ring-sky-900/[0.04]">{patient.name.trim().slice(0, 1).toUpperCase()}</span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">{patient.name}</p>
                              <p className="mt-1 truncate text-xs text-slate-500">{patient.age !== undefined ? `${patient.age} years` : "Age not provided"}{patient.email ? ` · ${patient.email}` : ""}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4"><span className="rounded-full border border-amber-100 bg-amber-50/80 px-2.5 py-1 text-xs font-medium text-amber-800">{patient.condition}</span></td>
                        <td className="px-5 py-4 text-sm text-slate-600">{doctor?.name ?? "Doctor unavailable"}</td>
                        <td className="px-5 py-4 text-xs text-slate-500">{new Date(patient.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button className="rounded-lg border border-teal-100 bg-teal-50 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 transition hover:bg-teal-100" onClick={() => void showPatientDetails(patient)} type="button">View</button>
                            <button className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-teal-200 hover:bg-teal-50/50" onClick={() => startEdit(patient)} type="button">Edit</button>
                            <button className="rounded-lg border border-red-100 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-50" onClick={() => void removePatient(patient)} type="button">Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {pagination && <Pagination onPageChange={changePage} pagination={pagination} />}
          </>
        )}
        </section>
      </Reveal>
      {detailsOpen && (
        <Reveal className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4">
          <section
            aria-labelledby="patient-details-title"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[1.5rem] border border-white bg-white p-5 shadow-2xl sm:p-7"
            role="dialog"
          >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">Patient record</p>
                  <h2 className="mt-1 text-xl font-semibold text-slate-950" id="patient-details-title">
                    {detailPatient?.name ?? "Patient details"}
                  </h2>
                </div>
                <button
                  aria-label="Close patient details"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  onClick={() => setDetailsOpen(false)}
                  type="button"
                >
                  Close
                </button>
              </div>
              {detailLoading ? (
                <LoadingState label="Loading patient details…" />
              ) : detailError ? (
                <div className="mt-4"><ErrorMessage>{detailError}</ErrorMessage></div>
              ) : detailPatient ? (
                <dl className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Condition</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{detailPatient.condition ?? "Not provided"}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Age</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{detailPatient.age ?? "Not provided"}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Email</dt>
                    <dd className="mt-1 break-all text-sm font-medium text-slate-800">{detailPatient.email ?? "Not provided"}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Phone</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{detailPatient.phone ?? "Not provided"}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Assigned doctor</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">
                      {detailPatient.doctorId && typeof detailPatient.doctorId !== "string"
                        ? `${detailPatient.doctorId.name} · ${detailPatient.doctorId.specialization} · ${detailPatient.doctorId.hospital}`
                        : "No doctor assigned"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Added</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{new Date(detailPatient.createdAt).toLocaleString()}</dd>
                  </div>
                </dl>
              ) : null}
          </section>
        </Reveal>
      )}
    </WorkspaceLayout>
  );
}
