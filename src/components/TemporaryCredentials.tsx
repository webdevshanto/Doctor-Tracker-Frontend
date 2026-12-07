"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { TemporaryCredentials as Credentials } from "@/lib/types";

export function TemporaryCredentials({
  credentials,
  onDismiss,
}: {
  credentials: Credentials;
  onDismiss: () => void;
}) {
  const [copyError, setCopyError] = useState("");
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  async function copyPassword() {
    setCopyError("");
    setCopied(false);
    try {
      await navigator.clipboard.writeText(credentials.temporaryPassword);
      setCopied(true);
    } catch {
      setCopyError("Copy was unavailable. Select and copy the password manually.");
    }
  }

  return (
    <motion.section
      animate={{ opacity: 1, y: 0 }}
      aria-label="Temporary doctor sign-in credentials"
      className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      role="status"
      transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: "easeOut" }}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-sm font-semibold">Temporary sign-in credentials</h2>
          <p className="mt-1 text-xs">
            Share these securely with the doctor. They must change this password after signing in.
          </p>
        </div>
        <button
          className="w-fit rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          onClick={onDismiss}
          type="button"
        >
          Dismiss
        </button>
      </div>
      <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Email</dt>
          <dd className="mt-1 break-all">{credentials.email}</dd>
        </div>
        <div>
          <dt className="font-semibold">Temporary password</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2">
            <code className="break-all rounded bg-white px-2 py-1 font-mono">
              {credentials.temporaryPassword}
            </code>
            <button
              className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-100"
              onClick={() => void copyPassword()}
              type="button"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </dd>
        </div>
      </dl>
      {copyError && <p className="mt-2 text-xs text-red-700">{copyError}</p>}
    </motion.section>
  );
}
