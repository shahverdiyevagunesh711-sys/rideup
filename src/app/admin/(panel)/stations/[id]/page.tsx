import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { deleteStation, saveStation } from "../../../actions";
import { btnCls, btnDanger, Flash } from "../../../flash";
import { ConfirmButton } from "../../../ui";
import { StationFields } from "../../../station-fields";

export const metadata = { title: "Dayanacağı redaktə et" };

export default async function EditStation({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ err?: string }>;
}) {
  const { id } = await params;
  const { err } = await searchParams;
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: s } = await supabase.from("stations").select("*, station_inventory(vehicle_type,available)").eq("id", id).single();
  if (!s) notFound();
  const inv = Object.fromEntries((s.station_inventory ?? []).map((i: { vehicle_type: string; available: number }) => [i.vehicle_type, i.available]));

  return (
    <div className="max-w-4xl">
      <Link href="/admin/stations" className="text-sm font-semibold text-brand underline">← Dayanacaqlar</Link>
      <h1 className="mt-3 text-2xl font-extrabold">{s.name}</h1>
      <div className="mt-5" />
      <Flash err={err} />
      <form action={saveStation} className="space-y-5 rounded-3xl bg-white p-6 shadow-sm">
        <input type="hidden" name="id" value={s.id} />
        <StationFields s={s} inv={inv} />
        <button className={btnCls}>Yadda saxla</button>
      </form>
      <form action={deleteStation} className="mt-6">
        <input type="hidden" name="id" value={s.id} />
        <ConfirmButton message="Bu dayanacaq silinsin? Bu əməliyyat geri qaytarılmır." className={btnDanger}>
          Dayanacağı sil
        </ConfirmButton>
      </form>
    </div>
  );
}
