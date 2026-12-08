import { requireAdmin } from "@/lib/admin/auth";
import { deleteInquiry, toggleInquiry } from "../../actions";
import { btnDanger, btnGhost, Flash } from "../../flash";
import { ConfirmButton } from "../../ui";

export const metadata = { title: "Mesajlar" };

export default async function InquiriesAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const { ok, err } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Mesajlar</h1>
      <div className="mt-5" />
      <Flash ok={ok} err={err} />
      {(data ?? []).length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-ink/60">Mesaj yoxdur.</p>}
      <div className="space-y-3">
        {(data ?? []).map((m) => (
          <article key={m.id} className={`rounded-2xl bg-white p-5 shadow-sm ${m.is_read ? "" : "ring-2 ring-brand"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold">{m.name} <span className="font-medium text-ink/60">· {m.contact}</span></p>
              <p className="text-xs text-ink/50">{new Date(m.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku" })}</p>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p>
            <div className="mt-4 flex gap-2">
              <form action={toggleInquiry}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={m.is_read ? "0" : "1"} />
                <button className={btnGhost}>{m.is_read ? "Oxunmamış et" : "Oxunub"}</button>
              </form>
              <form action={deleteInquiry}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message="Mesaj silinsin?" className={btnDanger}>Sil</ConfirmButton>
              </form>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
