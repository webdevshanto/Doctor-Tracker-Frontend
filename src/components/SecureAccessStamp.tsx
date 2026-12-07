"use client";

import { motion, useReducedMotion } from "motion/react";

export function SecureAccessStamp() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <span className="absolute -right-2 top-12 hidden sm:block">
      <motion.span
        animate={{
          opacity: [0, 1, 1, 1],
          y: [-62, 2, -3, 0],
          scaleX: [1.05, 1.2, 0.96, 1],
          scaleY: [1.55, 0.66, 1.08, 1],
        }}
        className="relative z-10 inline-flex rounded-2xl border border-white/60 bg-white/90 px-3 py-2 text-[10px] font-semibold text-teal-900 shadow-xl shadow-slate-950/10 backdrop-blur"
        initial={{ opacity: 0, y: -58, scaleX: 1.05, scaleY: 1.55 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.42,
          delay: shouldReduceMotion ? 0 : 0.3,
          ease: ["easeIn", "easeOut", "easeOut"],
          times: [0, 0.5, 0.76, 1],
        }}
      >
        Secure admin access
      </motion.span>
      <motion.span
        animate={{ opacity: [0, 0.65, 0], scale: [0.72, 1.06, 1.55] }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-teal-200/90"
        initial={{ opacity: 0, scale: 0.72 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.32,
          delay: shouldReduceMotion ? 0 : 0.5,
          ease: "easeOut",
          times: [0, 0.18, 1],
        }}
      />
    </span>
  );
}
