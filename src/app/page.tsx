// Introduces the Doctor Tracker workspace and directs administrators to sign in.
import Link from "next/link";
import { ActivityTrendChart } from "@/components/ActivityTrendChart";
import { Reveal as HomeReveal } from "@/components/Reveal";
import { HomeSessionLink, HomeSessionProvider } from "@/components/HomeSessionLinks";
import { SecureAccessStamp } from "@/components/SecureAccessStamp";

const projectAreas = [
  {
    number: "01",
    title: "Doctor management",
    description: "Keep specialties, hospitals, and contact details organized in one directory.",
    accent: "bg-teal-100 text-teal-800",
  },
  {
    number: "02",
    title: "Connected patient records",
    description: "Keep each patient record connected to the responsible doctor.",
    accent: "bg-sky-100 text-sky-800",
  },
  {
    number: "03",
    title: "Practice insights",
    description: "Review patient totals, doctor workloads, and date-based activity.",
    accent: "bg-violet-100 text-violet-800",
  },
];

const previewModules = [
  { code: "DR", title: "Doctor directory", detail: "Profiles, specialties, and hospitals", color: "bg-teal-100 text-teal-800" },
  { code: "PT", title: "Patient records", detail: "Care details linked to your team", color: "bg-sky-100 text-sky-800" },
  { code: "↗", title: "Practice insights", detail: "Activity and useful trends", color: "bg-violet-100 text-violet-800" },
];

export default function Home() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f5f6f1] text-slate-900">
      <HomeSessionProvider>
      <div aria-hidden="true" className="pointer-events-none absolute -right-52 -top-72 -z-10 size-[42rem] rounded-full bg-teal-200/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-80 -left-52 -z-10 size-[42rem] rounded-full bg-sky-100/60 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-5 py-5 sm:px-10 lg:px-16">
        <Link className="flex shrink-0 items-center gap-3" href="/" aria-label="Doctor Tracker home">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#173e36] text-lg font-bold text-teal-200 shadow-lg shadow-teal-950/10">
            +
          </span>
          <span>
            <span className="block text-sm font-bold tracking-tight text-slate-900">Doctor Tracker</span>
            <span className="block text-[11px] text-slate-500">Care, clearly organized</span>
          </span>
        </Link>
        <HomeSessionLink
          anonymousLabel="Sign in"
          authenticatedLabel="Open workspace"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-teal-200 hover:text-teal-800 sm:text-sm"
        />
      </header>

      <section className="relative mx-auto max-w-[88rem] px-5 pb-12 pt-3 sm:px-10 sm:pb-16 lg:px-16 lg:pt-5">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(118deg,#16332f_0%,#1b5147_58%,#347b66_100%)] shadow-[0_35px_100px_-45px_rgba(22,51,47,0.62)]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-44 -top-64 -z-10 size-[42rem] rounded-full border border-white/[0.08]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-40 -z-10 size-[30rem] rounded-full border border-white/[0.08]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-52 -left-32 -z-10 size-[30rem] rounded-full bg-teal-400/10 blur-3xl" />

          <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14 lg:p-14 xl:p-16">
            <HomeReveal className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-teal-100 sm:text-[11px]">
                <span className="size-1.5 rounded-full bg-teal-300 shadow-[0_0_10px_2px_rgba(94,234,212,0.4)]" />
                A calmer way to coordinate care
              </p>
              <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.055em] text-white sm:text-5xl lg:text-6xl">
                Your care team,
                <span className="block text-teal-200">beautifully connected.</span>
              </h1>
              <p className="mt-6 max-w-lg text-sm leading-7 text-teal-50/75 sm:text-base">
                A secure workspace for doctor profiles, connected patient records, and care-team activity.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <HomeSessionLink
                  anonymousLabel="Sign in"
                  authenticatedLabel="Open workspace"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-300 px-5 py-3 text-sm font-bold text-[#16332f] shadow-lg shadow-teal-950/20 transition hover:-translate-y-0.5 hover:bg-teal-200"
                />
                <Link
                  className="inline-flex items-center rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-teal-50 transition hover:bg-white/10"
                  href="/register"
                >
                  Patient sign up
                </Link>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-teal-50/65">
                <span className="inline-flex items-center gap-2"><span className="size-1 rounded-full bg-teal-300" />Doctor directory</span>
                <span className="inline-flex items-center gap-2"><span className="size-1 rounded-full bg-teal-300" />Patient management</span>
                <span className="inline-flex items-center gap-2"><span className="size-1 rounded-full bg-teal-300" />Useful analytics</span>
              </div>
            </HomeReveal>

            <HomeReveal className="relative mx-auto w-full max-w-xl" delay={0.16}>
              <div aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-teal-300/15 blur-2xl" />
              <div className="relative rounded-[1.65rem] border border-white/20 bg-[#f8fbfa] p-4 shadow-2xl shadow-[#071c1c]/30 sm:p-5">
                <div className="flex items-center justify-between border-b border-slate-200/80 px-1 pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-teal-800">Workspace preview</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">One connected practice</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Admin portal
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {previewModules.map((module, index) => (
                    <HomeReveal key={module.code} delay={index * 0.1}>
                      <article
                        className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-[0_8px_24px_-20px_rgba(15,23,42,0.3)] sm:p-4"
                      >
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${module.color}`}>
                          {module.code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-900 sm:text-sm">{module.title}</p>
                          <p className="mt-1 truncate text-[10px] text-slate-500 sm:text-xs">{module.detail}</p>
                        </div>
                        <span className="grid size-7 place-items-center rounded-full bg-slate-50 text-slate-400">
                          <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </span>
                      </article>
                    </HomeReveal>
                  ))}
                </div>

                <div className="mt-3 overflow-hidden rounded-2xl bg-[#16332f] p-4 text-white sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-teal-200/70">Practice pulse</p>
                      <p className="mt-1 text-sm font-semibold">Activity, at a glance</p>
                    </div>
                    <span className="rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[9px] font-semibold text-teal-100/75">Insights</span>
                  </div>
                  <ActivityTrendChart />
                  <div className="flex items-center gap-2 text-[10px] text-teal-50/60">
                    <span className="size-1.5 rounded-full bg-teal-300" />
                    Illustrative interface preview
                  </div>
                </div>
              </div>
              <SecureAccessStamp />
            </HomeReveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 pb-16 sm:px-10 sm:pb-20 lg:px-16" id="workspace">
        <HomeReveal className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-teal-800">Inside your workspace</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-3xl">
              Everything in its right place.
            </h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-slate-500">
            Purpose-built tools keep the everyday admin work clear, connected, and easy to navigate.
          </p>
        </HomeReveal>
        <div className="grid gap-4 md:grid-cols-3">
          {projectAreas.map((area, index) => (
            <HomeReveal className="h-full" delay={index * 0.1} key={area.number}>
              <article
                className="group h-full rounded-[1.5rem] border border-white bg-white/80 p-5 shadow-[0_12px_36px_-28px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/70 transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_44px_-28px_rgba(15,23,42,0.28)] sm:p-6"
              >
                <div className="flex items-center">
                  <span className={`grid size-11 place-items-center rounded-2xl text-xs font-bold ${area.accent}`}>{area.number}</span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">{area.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{area.description}</p>
              </article>
            </HomeReveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 pb-16 sm:px-10 lg:px-16" id="approach">
        <div className="grid gap-8 rounded-[1.8rem] border border-teal-100/80 bg-[linear-gradient(110deg,rgba(236,253,250,0.9),rgba(255,255,255,0.85))] p-6 sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:p-10">
          <HomeReveal>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-teal-800">Designed for focus</p>
            <h2 className="mt-3 max-w-md text-2xl font-semibold leading-tight tracking-[-0.04em] text-slate-950 sm:text-3xl">
              Less searching. More clarity for your care team.
            </h2>
          </HomeReveal>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["01", "Stay organized", "Find doctor and patient details in one place."],
              ["02", "Keep records linked", "See which doctor is responsible for each patient."],
              ["03", "Review activity", "Use date-based insights to understand the practice."],
            ].map(([number, title, detail]) => (
              <HomeReveal className="border-l border-teal-200 pl-4" delay={(Number(number) - 1) * 0.1} key={number}>
                <p className="text-[10px] font-bold tracking-[0.14em] text-teal-700">{number}</p>
                <h3 className="mt-2 text-xs font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-[11px] leading-5 text-slate-500">{detail}</p>
              </HomeReveal>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-white/40">
        <div className="mx-auto flex max-w-[88rem] flex-col gap-3 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16">
          <p>Doctor Tracker · Care, clearly organized</p>
          <HomeSessionLink
            anonymousLabel="Sign in"
            authenticatedLabel="Open workspace"
            className="inline-flex items-center gap-2 font-semibold text-teal-800 transition hover:text-teal-950"
          />
        </div>
      </footer>
      </HomeSessionProvider>
    </main>
  );
}
