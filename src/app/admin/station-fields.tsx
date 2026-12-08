import { inputCls } from "./flash";

export function StationFields({
  s,
  inv,
}: {
  s?: { name: string; district: string | null; lat: number; lng: number; capacity: number; is_active: boolean };
  inv?: Record<string, number>;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      <label className="text-sm md:col-span-2">Ad<input name="name" defaultValue={s?.name} required maxLength={120} className={inputCls} /></label>
      <label className="text-sm md:col-span-2">Rayon<input name="district" defaultValue={s?.district ?? ""} maxLength={80} className={inputCls} /></label>
      <label className="text-sm">Enlik (lat)<input name="lat" type="number" step="any" defaultValue={s?.lat ?? 40.4093} required className={inputCls} /></label>
      <label className="text-sm">Uzunluq (lng)<input name="lng" type="number" step="any" defaultValue={s?.lng ?? 49.8671} required className={inputCls} /></label>
      <label className="text-sm">Tutum (1-60)<input name="capacity" type="number" min={1} max={60} defaultValue={s?.capacity ?? 12} required className={inputCls} /></label>
      <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={s?.is_active ?? true} className="h-4 w-4 accent-brand" /> Aktiv</label>
      <label className="text-sm">Velosiped<input name="inv_bike" type="number" min={0} max={60} defaultValue={inv?.bike ?? 0} className={inputCls} /></label>
      <label className="text-sm">Elektrik velosiped<input name="inv_ebike" type="number" min={0} max={60} defaultValue={inv?.ebike ?? 0} className={inputCls} /></label>
      <label className="text-sm">Elektrik skuter<input name="inv_escooter" type="number" min={0} max={60} defaultValue={inv?.escooter ?? 0} className={inputCls} /></label>
    </div>
  );
}
