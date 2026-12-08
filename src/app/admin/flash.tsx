export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <p
      role={err ? "alert" : "status"}
      className={`mb-5 rounded-xl px-4 py-3 text-sm font-medium ${err ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}
    >
      {err ?? ok}
    </p>
  );
}

export const inputCls = "w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm";
export const btnCls = "rounded-full bg-brand px-5 py-2 text-sm font-bold text-white hover:bg-brand-dark";
export const btnGhost = "rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold hover:border-ink";
export const btnDanger = "rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50";
