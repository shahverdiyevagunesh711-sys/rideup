import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { importStations, saveStation } from "../../actions";
import { btnCls, btnGhost, Flash, inputCls } from "../../flash";
import { StationFields } from "../../station-fields";

export const metadata = { title: "Dayanacaqlar" };

export default async function StationsAdmin({ searchParams }: { searchParams: Promise<{ q?: string; ok?: string; err?: string }> }) {
  const { q = "", ok, err } = await searchParams;
  const { supabase } = await requireAdmin();
  let query = supabase.from("stations").select("id,name,district,capacity,is_active,station_inventory(vehicle_type,available)").order("name").limit(300);
  const term = q.trim().slice(0, 60).replace(/[%,()]/g, "");
  if (term) query = query.or(`name.ilike.%${term}%,district.ilike.%${term}%`);
  const { data: stations } = await query;

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Dayanacaqlar</h1>
      <div className="mt-5" />
      <Flash ok={ok} err={err} />

      <form className="mb-5 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Ad və ya rayon axtar" className={`${inputCls} max-w-xs`} />
        <button className={btnGhost}>Axtar</button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-black/10 text-ink/60">
            <tr>
              <th className="px-4 py-3">Ad</th><th className="px-3 py-3">Rayon</th>
              <th className="px-3 py-3">Velo / E-velo / Skuter</th><th className="px-3 py-3">Tutum</th><th className="px-3 py-3">Status</th><th />
            </tr>
          </thead>
          <tbody>
            {(stations ?? []).map((s) => {
              const g = (t: string) => s.station_inventory?.find((i: { vehicle_type: string }) => i.vehicle_type === t)?.available ?? 0;
              return (
                <tr key={s.id} className="border-b border-black/5 last:border-0">
                  <td className="px-4 py-3 font-semibold">{s.name}</td>
                  <td className="px-3 py-3">{s.district}</td>
                  <td className="px-3 py-3">{g("bike")} / {g("ebike")} / {g("escooter")}</td>
                  <td className="px-3 py-3">{s.capacity}</td>
                  <td className="px-3 py-3">{s.is_active ? "Aktiv" : "Passiv"}</td>
                  <td className="px-3 py-3 text-right"><Link href={`/admin/stations/${s.id}`} className="font-bold text-brand underline">Redaktə</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <details className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
        <summary className="cursor-pointer font-extrabold">+ Yeni dayanacaq</summary>
        <form action={saveStation} className="mt-5 space-y-4">
          <StationFields />
          <button className={btnCls}>Əlavə et</button>
        </form>
      </details>

      <details className="mt-4 rounded-3xl bg-white p-6 shadow-sm">
        <summary className="cursor-pointer font-extrabold">CSV ilə toplu yükləmə</summary>
        <form action={importStations} encType="multipart/form-data" className="mt-5 space-y-3">
          <p className="text-sm text-ink/70">
            Sütunlar (vergüllə): <code>name,district,lat,lng,capacity,bike,ebike,escooter</code>. İlk sətir başlıq ola bilər. Maksimum 500 sətir.
          </p>
          <input type="file" name="csv" accept=".csv,text/csv" required className="block text-sm" />
          <button className={btnCls}>Yüklə</button>
        </form>
      </details>
    </div>
  );
}
