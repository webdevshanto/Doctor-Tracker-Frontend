// Provides reusable loading, error, and empty states for workspace screens.
export function ErrorMessage({ children }: { children: string }) {
  return (
    <div
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      role="alert"
    >
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="px-6 py-14 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-teal-50 text-lg font-bold text-teal-700">
        +
      </span>
      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}

export function LoadingState({ label = "Loading records…" }: { label?: string }) {
  return (
    <div className="px-6 py-14 text-center text-sm text-slate-500" role="status">
      {label}
    </div>
  );
}
