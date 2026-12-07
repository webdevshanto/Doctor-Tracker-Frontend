"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";

export function AuthPageShell({ children }: { children: ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-[#f5f6f1] lg:grid-cols-[1.05fr_0.95fr]">
      <Link
        className="absolute right-5 top-5 z-20 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur transition hover:border-teal-200 hover:text-teal-800 lg:right-8 lg:top-8"
        href="/"
      >
        <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
          <path d="M9 12h12" />
        </svg>
        Back to home
      </Link>

      <motion.section
        animate={{ opacity: 1, x: 0 }}
        className="relative hidden overflow-hidden bg-[#16332f] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16"
        initial={shouldReduceMotion ? false : { opacity: 0, x: -18 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <div aria-hidden="true" className="absolute -right-36 -top-32 size-[34rem] rounded-full border border-white/[0.07]" />
        <div aria-hidden="true" className="absolute -right-16 -top-12 size-[26rem] rounded-full border border-white/[0.07]" />
        <div aria-hidden="true" className="absolute -bottom-48 -left-40 size-[30rem] rounded-full bg-teal-500/10 blur-3xl" />
        <Link className="relative flex items-center gap-3" href="/">
          <span className="grid size-11 place-items-center rounded-2xl bg-teal-300 text-xl font-bold text-[#16332f] shadow-lg shadow-teal-950/20">
            +
          </span>
          <span>
            <span className="block text-sm font-bold">Doctor Tracker</span>
            <span className="block text-xs text-teal-100/65">Care, clearly organized</span>
          </span>
        </Link>
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-100/10 bg-white/[0.05] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-200">
            <span className="size-1.5 rounded-full bg-teal-300" />
            A calmer way to coordinate care
          </p>
          <h1 className="mt-6 max-w-lg text-5xl font-semibold leading-[1.05] tracking-[-0.055em] xl:text-6xl">
            Your care team, connected.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-7 text-teal-50/65">
            Keep doctor profiles, patient records, and meaningful insights together in one secure workspace.
          </p>
          <div className="mt-9 flex flex-wrap gap-2">
            {["Doctors", "Patients", "Insights"].map((item) => (
              <span className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-teal-50/80" key={item}>
                {item}
              </span>
            ))}
          </div>
          <div className="mt-12 max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-100/50">Connected care</span>
              <span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_12px_2px_rgba(110,231,183,0.25)]" />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex -space-x-2">
                {["DR", "PT", "+"].map((label, index) => (
                  <span className={`grid size-8 place-items-center rounded-full border-2 border-[#1b4038] text-[9px] font-bold ${index === 2 ? "bg-teal-300 text-[#16332f]" : "bg-white/10 text-teal-50"}`} key={label}>
                    {label}
                  </span>
                ))}
              </div>
              <p className="text-xs text-teal-50/70">One clear view of your practice</p>
            </div>
          </div>
        </div>
        <p className="relative text-xs text-teal-100/50">Secure care workspace</p>
      </motion.section>

      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="relative flex items-center justify-center px-5 py-12 sm:px-10"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        transition={{ delay: 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div aria-hidden="true" className="absolute right-0 top-0 -z-0 size-72 rounded-full bg-teal-100/50 blur-3xl" />
        <div className="relative z-10 w-full max-w-md">
          <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-800 lg:hidden" href="/">
            <span className="grid size-9 place-items-center rounded-xl bg-[#173e36] text-lg text-teal-200">+</span>
            Doctor Tracker
          </Link>
          <Reveal delay={0.12}>{children}</Reveal>
        </div>
      </motion.section>
    </main>
  );
}
