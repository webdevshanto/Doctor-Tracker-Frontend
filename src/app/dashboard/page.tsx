"use client";

// Loads practice analytics and derives the daily registration chart for display.
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { motion, useReducedMotion } from "motion/react";
import { EmptyState, ErrorMessage, LoadingState } from "@/components/Feedback";
import { WorkspaceLayout } from "@/components/WorkspaceLayout";
import { apiRequest, queryString } from "@/lib/api";
import type { ApiEnvelope, DashboardData } from "@/lib/types";

const numberFormatter = new Intl.NumberFormat();
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

type DashboardRange =
  | { days: number }
  | { startDate: string; endDate: string };

export default function DashboardPage() {
  const chartRef = useRef<SVGSVGElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [selectedDays, setSelectedDays] = useState("30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [range, setRange] = useState<DashboardRange>({ days: 30 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const query =
      "days" in range
        ? queryString({ days: range.days })
        : queryString({ startDate: range.startDate, endDate: range.endDate });
    apiRequest<ApiEnvelope<DashboardData>>(`/dashboard${query}`)
      .then((response) => {
        if (!active) return;
        setDashboard(response.data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setDashboard(null);
        setError(cause instanceof Error ? cause.message : "Unable to load analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  const chartData = useMemo(() => {
    return dashboard?.dailyStats ?? [];
  }, [dashboard]);

  const activityTotals = useMemo(
    () =>
      chartData.reduce(
        (totals, item) => ({
          doctors: totals.doctors + item.doctorCount,
          patients: totals.patients + item.patientCount,
        }),
        { doctors: 0, patients: 0 },
      ),
    [chartData],
  );
  const maxDailyCount = Math.max(
    1,
    ...chartData.flatMap(({ doctorCount, patientCount }) => [doctorCount, patientCount]),
  );
  const chartPoints = (field: "doctorCount" | "patientCount") =>
    chartData
      .map((item, index) => {
        const x = chartData.length > 1 ? (index / (chartData.length - 1)) * 760 + 20 : 400;
        const y = 176 - (item[field] / maxDailyCount) * 145;
        return `${x},${y}`;
      })
      .join(" ");

  useEffect(() => {
    const svg = chartRef.current;
    if (
      !svg ||
      shouldReduceMotion ||
      !chartData.some(({ doctorCount, patientCount }) => doctorCount > 0 || patientCount > 0)
    ) return;

    const context = gsap.context(() => {
      svg.querySelectorAll<SVGPolylineElement>("polyline[data-chart-line]").forEach((line, index) => {
        const length = line.getTotalLength();
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(line, {
          strokeDashoffset: 0,
          duration: 1.15,
          delay: index * 0.12,
          ease: "power2.out",
        });
      });
      gsap.fromTo(
        svg.querySelectorAll("circle[data-chart-point]"),
        { opacity: 0, scale: 0, transformOrigin: "center center" },
        { opacity: 1, scale: 1, duration: 0.35, stagger: 0.025, delay: 0.5, ease: "back.out(1.7)" },
      );
    }, svg);

    return () => context.revert();
  }, [chartData, shouldReduceMotion]);

  function applyDateFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!startDate && !endDate) {
      setLoading(true);
      setRange({ days: Number(selectedDays) });
      return;
    }

    if (!startDate || !endDate) {
      setError("Choose both a start date and an end date.");
      return;
    }

    if (startDate > endDate) {
      setError("Start date must be on or before the end date.");
      return;
    }

    const duration = Date.parse(`${endDate}T00:00:00.000Z`) -
      Date.parse(`${startDate}T00:00:00.000Z`);
    if (duration > 364 * DAY_IN_MILLISECONDS) {
      setError("Date range cannot exceed 365 days.");
      return;
    }

    setLoading(true);
    setRange({ startDate, endDate });
  }

  function resetDateFilter() {
    setSelectedDays("30");
    setStartDate("");
    setEndDate("");
    setError("");
    setLoading(true);
    setRange({ days: 30 });
  }

  const rangeLabel =
    "days" in range
      ? `Last ${range.days} days`
      : `${dashboard?.dateRange.startDate ?? range.startDate} – ${dashboard?.dateRange.endDate ?? range.endDate}`;

  return (
    <WorkspaceLayout>
      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-7 overflow-hidden rounded-[1.8rem] bg-[linear-gradient(118deg,#16332f_0%,#1b5147_58%,#347b66_100%)] p-6 text-white shadow-[0_24px_70px_-35px_rgba(22,51,47,0.72)] sm:p-8"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        transition={{ duration: 0.4 }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-40 size-[30rem] rounded-full border border-white/[0.08]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-24 size-[21rem] rounded-full border border-white/[0.08]" />
        <svg aria-hidden="true" className="pointer-events-none absolute -bottom-5 right-0 hidden h-36 w-72 opacity-20 sm:block" fill="none" viewBox="0 0 288 144">
          <path d="M0 120 48 94l40 18 42-58 45 32 40-48 38 16 35-38" stroke="white" strokeWidth="2" />
          <path d="M0 138 48 112l40 18 42-58 45 32 40-48 38 16 35-38" stroke="white" strokeDasharray="3 7" />
          <circle cx="175" cy="86" r="4" fill="white" />
          <circle cx="215" cy="38" r="4" fill="white" />
        </svg>
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-100">
              <span className="size-1.5 rounded-full bg-teal-300 shadow-[0_0_10px_2px_rgba(94,234,212,0.4)]" />
              Practice overview
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em] sm:text-[2.4rem]">Dashboard</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-teal-50/70">A clear view of your practice, patient activity, and care team.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm backdrop-blur-md">
            <svg aria-hidden="true" className="size-4 text-teal-200" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
              <rect height="16" rx="2" width="18" x="3" y="5" />
              <path d="M16 3v4M8 3v4M3 11h18" />
            </svg>
            {rangeLabel}
          </span>
        </div>
      </motion.section>

      <form
        className="mb-5 grid gap-3 rounded-[1.5rem] border border-white bg-white/80 p-4 shadow-sm ring-1 ring-slate-200/60 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto_auto]"
        onSubmit={applyDateFilter}
      >
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-slate-500">Quick period</span>
          <select
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
            onChange={(event) => {
              setSelectedDays(event.target.value);
              setStartDate("");
              setEndDate("");
            }}
            value={selectedDays}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 365 days</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-slate-500">Start date</span>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
            onChange={(event) => setStartDate(event.target.value)}
            type="date"
            value={startDate}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold text-slate-500">End date</span>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
            onChange={(event) => setEndDate(event.target.value)}
            type="date"
            value={endDate}
          />
        </label>
        <button
          className="self-end rounded-xl bg-[#173e36] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          {loading ? "Loading…" : "Apply"}
        </button>
        <button
          className="self-end rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-teal-200 hover:text-teal-800 disabled:opacity-60"
          disabled={loading}
          onClick={resetDateFilter}
          type="button"
        >
          Reset
        </button>
      </form>

      {error && <div className="mb-6"><ErrorMessage>{error}</ErrorMessage></div>}
      {loading ? (
        <div className="rounded-[1.75rem] border border-white bg-white/80 shadow-sm"><LoadingState label="Loading dashboard data…" /></div>
      ) : dashboard ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              { label: "Total doctors", value: dashboard.totalDoctors, note: "Profiles in your directory", color: "text-teal-800", tile: "bg-teal-50", accent: "from-teal-400 to-emerald-300", symbol: "DR" },
              { label: "Total patients", value: dashboard.totalPatients, note: "Connected patient records", color: "text-sky-800", tile: "bg-sky-50", accent: "from-sky-400 to-cyan-300", symbol: "PT" },
              { label: "Patients / doctor", value: dashboard.totalDoctors ? (dashboard.totalPatients / dashboard.totalDoctors).toFixed(1) : "0.0", note: "Average across all doctors", color: "text-violet-800", tile: "bg-violet-50", accent: "from-violet-400 to-fuchsia-300", symbol: "÷" },
              { label: "New doctors", value: activityTotals.doctors, note: rangeLabel, color: "text-fuchsia-800", tile: "bg-fuchsia-50", accent: "from-fuchsia-400 to-violet-300", symbol: "DR" },
              { label: "New patients", value: activityTotals.patients, note: rangeLabel, color: "text-amber-800", tile: "bg-amber-50", accent: "from-amber-400 to-orange-300", symbol: "PT" },
            ].map((stat, index) => (
              <motion.article
                animate={{ opacity: 1, y: 0 }}
                className="group relative overflow-hidden rounded-[1.5rem] border border-white bg-white/90 p-5 shadow-[0_8px_28px_-18px_rgba(15,23,42,0.2)] ring-1 ring-slate-200/60 transition-shadow hover:shadow-[0_18px_42px_-22px_rgba(15,23,42,0.25)]"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                key={stat.label}
                transition={{ delay: 0.08 + index * 0.07, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
              >
                <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.accent}`} />
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid size-10 place-items-center rounded-xl text-[10px] font-bold ${stat.tile} ${stat.color}`}>{stat.symbol}</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-700">Live</span>
                </div>
                <p className="mt-5 text-[11px] font-semibold text-slate-500">{stat.label}</p>
                <p className="mt-1 text-[2rem] font-semibold leading-none tracking-[-0.05em] text-slate-950">{numberFormatter.format(Number(stat.value))}</p>
                <p className="mt-2 text-[11px] text-slate-400">{stat.note}</p>
                <span className="pointer-events-none absolute -bottom-12 -right-8 size-28 rounded-full bg-teal-50/60 blur-2xl transition-opacity group-hover:opacity-0" />
              </motion.article>
            ))}
          </section>

          <section className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
            <motion.article
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[1.6rem] border border-white bg-white/90 p-5 shadow-[0_8px_28px_-18px_rgba(15,23,42,0.2)] ring-1 ring-slate-200/60 sm:p-6"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              transition={{ delay: 0.18, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Daily registrations</h2>
                  <p className="mt-1 text-xs text-slate-500">Doctor and patient additions · {rangeLabel}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-fuchsia-50 px-2.5 py-1.5 text-fuchsia-800">
                    <span className="size-1.5 rounded-full bg-fuchsia-600" />
                    {activityTotals.doctors} doctors
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1.5 text-teal-800">
                    <span className="size-1.5 rounded-full bg-teal-600" />
                    {activityTotals.patients} patients
                  </span>
                </div>
              </div>
              {activityTotals.doctors === 0 && activityTotals.patients === 0 ? (
                <EmptyState title="No activity in this period" description="Doctor and patient registrations will appear here." />
              ) : (
                <div className="mt-5 overflow-hidden">
                  <svg aria-label="Daily doctor and patient registrations" className="h-56 w-full overflow-visible" preserveAspectRatio="none" ref={chartRef} role="img" viewBox="0 0 800 210">
                    {[30, 75, 120, 165].map((y) => (
                      <line key={`horizontal-${y}`} stroke="#cbd8d5" strokeDasharray="4 4" strokeWidth="1.25" x1="20" x2="780" y1={y} y2={y} />
                    ))}
                    {[20, 172, 324, 476, 628, 780].map((x) => (
                      <line key={`vertical-${x}`} stroke="#d5e0dd" strokeDasharray="4 4" strokeWidth="1.1" x1={x} x2={x} y1="20" y2="180" />
                    ))}
                    <polyline data-chart-line="doctors" fill="none" points={chartPoints("doctorCount")} stroke="#a21caf" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
                    <polyline data-chart-line="patients" fill="none" points={chartPoints("patientCount")} stroke="#26755f" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
                    {chartData.map(({ date, doctorCount, patientCount }, index) => {
                      const x = chartData.length > 1 ? (index / (chartData.length - 1)) * 760 + 20 : 400;
                      return (
                        <g key={date}>
                          {doctorCount > 0 && (
                            <circle
                              cx={x}
                              cy={176 - (doctorCount / maxDailyCount) * 145}
                              className="drop-shadow-sm"
                              data-chart-point
                              fill="#c026d3"
                              r="4.5"
                            >
                              <title>{`${date}: ${doctorCount} new doctors`}</title>
                            </circle>
                          )}
                          {patientCount > 0 && (
                            <circle
                              cx={x}
                              cy={176 - (patientCount / maxDailyCount) * 145}
                              className="drop-shadow-sm"
                              data-chart-point
                              fill="#14b8a6"
                              r="4.5"
                            >
                              <title>{`${date}: ${patientCount} new patients`}</title>
                            </circle>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex justify-between px-1 text-[10px] font-medium text-slate-400">
                    <span>{dashboard.dateRange.startDate}</span><span>{dashboard.dateRange.endDate}</span>
                  </div>
                </div>
              )}
            </motion.article>

            <motion.article
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[1.6rem] border border-white bg-white/90 p-5 shadow-[0_8px_28px_-18px_rgba(15,23,42,0.2)] ring-1 ring-slate-200/60 sm:p-6"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              transition={{ delay: 0.25, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Patients by doctor</h2>
                <p className="mt-1 text-xs text-slate-500">Top doctors by linked patient count</p>
              </div>
              {dashboard.patientsPerDoctor.length === 0 ? (
                <EmptyState title="No doctor data yet" description="Add doctors and connect patients to see the breakdown." />
              ) : (
                <div className="mt-6 space-y-5">
                  {dashboard.patientsPerDoctor.slice(0, 6).map((doctor) => (
                    <motion.div
                      animate={{ opacity: 1, x: 0 }}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 8 }}
                      key={doctor.doctorId}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium text-slate-700">{doctor.doctorName}</span>
                        <span className="shrink-0 font-semibold text-slate-900">{doctor.patientCount}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-teal-700 to-teal-400"
                          style={{ width: `${Math.max(3, (doctor.patientCount / Math.max(1, dashboard.totalPatients)) * 100)}%` }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.article>
          </section>
        </>
      ) : null}
    </WorkspaceLayout>
  );
}
