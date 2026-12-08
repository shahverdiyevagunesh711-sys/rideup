import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { updateReservation } from "../../actions";
import { btnCls, Flash, inputCls } from "../../flash";

export const metadata = { title: "Rezervasiyalar" };

const statusLabel: Record<string, string> = { pending: "Gözləyir", confirmed: "Təsdiqlənib", cancelled: "Ləğv edilib", completed: "Tamamlanıb" };
const payLabel: Record<string, string> = { unpaid: "Ödənilməyib", paid: "Ödənilib", refunded: "Qaytarılıb" };
const typeLabel: Record<string, string> = { bike: "Velosiped", ebike: "Elektrik velosiped", escooter: "Elektrik skuter" };

export default async function ReservationsAdmin({ searchParams }: { searchParams: Promise<{ status?: string; ok?: string; err?: string }> }) {
  const { status, ok, err } = await searchParams;
  const { supabase } = await requireAdmin();
  let q = supabase
    .from("reservations")
    .select("id,vehicle_type,start_at,duration_minutes,total_price,status,payment_status,admin_note,created_at,stations(name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status && statusLabel[status]) q = q.eq("status", status);
  const { data: rows } = await q;

  // customer details come from profiles (admin can read all)
  const ids = (rows ?? []).map((r) => r.id);
  const { data: withUser } = ids.length
    ? await supabase.from("reservations").select("id,user_id").in("id", ids)
    : { data: [] as { id: string; user_id: string }[] };
  const userIds = [...new Set((withUser ?? []).map((r) => r.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id,full_name,email,phone").in("id", userIds)
    : { data: [] as { id: string; full_name: string | null; email: string | null; phone: string | null }[] };
  const owner = (rid: string) => {
    const uid = withUser?.find((r) => r.id === rid)?.user_id;
    return profiles?.find((p) => p.id === uid);
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Rezervasiyalar</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {[["", "Hamısı"], ...Object.entries(statusLabel)].map(([k, v]) => (
          <Link key={k} href={k ? `/admin/reservations?status=${k}` : "/admin/reservations"}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${(status ?? "") === k ? "bg-brand text-white" : "bg-white hover:bg-soft"}`}>{v}</Link>
        ))}
      </div>
      <div className="mt-5" />
      <Flash ok={ok} err={err} />
      {(rows ?? []).length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-ink/60">Hələ rezervasiya yoxdur.</p>}
      <div className="space-y-4">
        {(rows ?? []).map((r) => {
          const o = owner(r.id);
          const st = (r.stations as unknown as { name: string } | null)?.name;
          return (
            <form key={r.id} action={updateReservation} className="rounded-2xl bg-white p-5 shadow-sm">
              <input type="hidden" name="id" value={r.id} />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-extrabold">{typeLabel[r.vehicle_type]} · {st}</p>
                  <p className="text-sm text-ink/70">
                    {new Date(r.start_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku" })} · {r.duration_minutes} dəq · <b>{r.total_price} ₼</b>
                  </p>
                  <p className="mt-1 text-sm">{o?.full_name ?? "—"} · {o?.email ?? "—"} · {o?.phone ?? "—"}</p>
                </div>
                <p className="text-xs text-ink/50">{new Date(r.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku" })}</p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <select name="status" defaultValue={r.status} className={inputCls}>
                  {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select name="payment_status" defaultValue={r.payment_status} className={inputCls}>
                  {Object.entries(payLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input name="admin_note" defaultValue={r.admin_note ?? ""} maxLength={500} placeholder="Qeyd" className={`${inputCls} sm:col-span-1`} />
                <button className={btnCls}>Yenilə</button>
              </div>
            </form>
          );
        })}
      </div>
    </div>
  );
}
