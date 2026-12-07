"use client";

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
} from "@/lib/types";

export default function DoctorWorkspacePage() {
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<ApiEnvelope<Doctor>>("/doctors/me"),
      apiRequest<ListResponse<Patient>>(
        `/doctors/me/patients${queryString({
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
        setDoctor(doctorResponse.data);
        setPatients(patientResponse.data);
        setPagination(patientResponse.pagination);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load your workspace.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, appliedSearch, appliedStartDate, appliedEndDate]);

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
    <WorkspaceLayout role="doctor">
      {error && <div className="mb-5"><ErrorMessage>{error}</ErrorMessage></div>}
      {doctor && (
        <Reveal delay={0.04}>
          <section className="mb-6 rounded-[1.7rem] bg-[linear-gradient(118deg,#16332f_0%,#1b5147_62%,#347b66_100%)] p-6 text-white shadow-[0_24px_70px_-35px_rgba(22,51,47,0.62)] sm:p-8">
            <p className="inline-flex rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-100">
              Doctor workspace
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em]">{doctor.name}</h1>
            <p className="mt-2 text-sm text-teal-50/75">
              {doctor.specialization} · {doctor.hospital}
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-teal-50/80">
              <span className="rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2">{doctor.email}</span>
              <span className="rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2">{doctor.phone}</span>
            </div>
          </section>
        </Reveal>
      )}

      <Reveal delay={0.12}>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">Care team</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">My patients</h2>
            <p className="mt-1 text-sm text-slate-500">Patients assigned to your doctor profile.</p>
          </div>
          <span className="w-fit rounded-xl border border-white bg-white/80 px-4 py-2.5 text-xs font-medium text-slate-600 shadow-sm">
            <strong className="mr-1 text-slate-900">{pagination?.total ?? 0}</strong> patient records
          </span>
        </div>
      </Reveal>

      <Reveal delay={0.18}>
        <form className="mb-4 grid gap-2 rounded-[1.35rem] border border-white bg-white/75 p-3 shadow-sm ring-1 ring-slate-200/70 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1.5fr)_1fr_1fr_auto]" onSubmit={applySearch}>
          <input
            className="w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patient name or condition"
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
          <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-900" type="submit">
            Apply filters
          </button>
        </form>
      </Reveal>

      <Reveal delay={0.24}>
        <section className="overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-[0_16px_44px_-32px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/70">
          {loading ? <LoadingState /> : patients.length === 0 ? (
            <EmptyState title="No patients found" description="Your assigned patient records will appear here." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                  <thead className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Patient</th>
                      <th className="px-5 py-3.5 font-semibold">Condition</th>
                      <th className="px-5 py-3.5 font-semibold">Contact</th>
                      <th className="px-5 py-3.5 font-semibold">Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {patients.map((patient) => (
                      <tr className="hover:bg-teal-50/35" key={patient._id}>
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-900">{patient.name}</p>
                          <p className="mt-1 text-xs text-slate-500">{patient.age !== undefined ? `${patient.age} years` : "Age not provided"}</p>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600">{patient.condition ?? "Not provided"}</td>
                        <td className="px-5 py-4 text-sm text-slate-600">{patient.phone ?? patient.email ?? "Not provided"}</td>
                        <td className="px-5 py-4 text-xs text-slate-500">{new Date(patient.createdAt).toLocaleDateString()}</td>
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
