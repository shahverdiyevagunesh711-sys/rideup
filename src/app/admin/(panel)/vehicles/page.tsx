import { requireAdmin } from "@/lib/admin/auth";
import { saveVehicleType, uploadVehicleImage } from "../../actions";
import { btnCls, btnGhost, Flash, inputCls } from "../../flash";

export const metadata = { title: "Nəqliyyat və qiymət" };

export default async function VehiclesAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const { ok, err } = await searchParams;
  const { supabase } = await requireAdmin();
  const [{ data: types }, { data: prices }] = await Promise.all([
    supabase.from("vehicle_types").select("*").order("sort_order"),
    supabase.from("prices").select("*"),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Nəqliyyat və qiymət</h1>
      <p className="mt-1 text-sm text-ink/60">Qiymətlər AZN ilə. Saytda növü gizlətmək üçün “Saytda göstər” işarəsini silin.</p>
      <div className="mt-5" />
      <Flash ok={ok} err={err} />
      <div className="space-y-8">
        {(types ?? []).map((t) => {
          const p = prices?.find((x) => x.vehicle_type === t.id);
          return (
            <section key={t.id} className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold">{t.name_az}</h2>
              <form action={saveVehicleType} className="mt-4 grid gap-4 md:grid-cols-2">
                <input type="hidden" name="id" value={t.id} />
                <label className="text-sm">Ad (AZ)<input name="name_az" defaultValue={t.name_az} required maxLength={100} className={inputCls} /></label>
                <label className="text-sm">Ad (EN)<input name="name_en" defaultValue={t.name_en} required maxLength={100} className={inputCls} /></label>
                <label className="text-sm">Qısa şüar (AZ)<input name="tagline_az" defaultValue={t.tagline_az ?? ""} maxLength={150} className={inputCls} /></label>
                <label className="text-sm">Qısa şüar (EN)<input name="tagline_en" defaultValue={t.tagline_en ?? ""} maxLength={150} className={inputCls} /></label>
                <label className="text-sm">Təsvir (AZ)<textarea name="description_az" defaultValue={t.description_az ?? ""} rows={3} maxLength={1000} className={inputCls} /></label>
                <label className="text-sm">Təsvir (EN)<textarea name="description_en" defaultValue={t.description_en ?? ""} rows={3} maxLength={1000} className={inputCls} /></label>
                <div className="grid grid-cols-3 gap-3 md:col-span-2">
                  <label className="text-sm">Dəqiqə (₼)<input name="per_minute" type="number" step="0.01" min="0" defaultValue={p?.per_minute} required className={inputCls} /></label>
                  <label className="text-sm">Saat (₼)<input name="per_hour" type="number" step="0.01" min="0" defaultValue={p?.per_hour} required className={inputCls} /></label>
                  <label className="text-sm">Gün (₼)<input name="per_day" type="number" step="0.01" min="0" defaultValue={p?.per_day} required className={inputCls} /></label>
                </div>
                <label className="flex items-center gap-2 text-sm md:col-span-2">
                  <input type="checkbox" name="is_active" defaultChecked={t.is_active} className="h-4 w-4 accent-brand" /> Saytda göstər
                </label>
                <div className="md:col-span-2"><button className={btnCls}>Yadda saxla</button></div>
              </form>

              <form action={uploadVehicleImage} encType="multipart/form-data" className="mt-6 flex flex-wrap items-center gap-4 border-t border-black/10 pt-5">
                <input type="hidden" name="id" value={t.id} />
                {t.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image_url} alt={t.name_az} className="h-20 w-28 rounded-xl object-cover" />
                )}
                <label className="text-sm">
                  Yeni şəkil (JPG/PNG/WEBP, 3 MB-a qədər)
                  <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required className="mt-1 block text-sm" />
                </label>
                <button className={btnGhost}>Şəkli yüklə</button>
              </form>
            </section>
          );
        })}
      </div>
    </div>
  );
}
