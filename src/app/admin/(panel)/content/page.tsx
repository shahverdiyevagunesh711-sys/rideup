import { requireAdmin } from "@/lib/admin/auth";
import { deleteFaq, deleteReview, saveContact, saveFaq, saveReview } from "../../actions";
import { btnCls, btnDanger, Flash, inputCls } from "../../flash";
import { ConfirmButton } from "../../ui";

export const metadata = { title: "FAQ və əlaqə" };

type Faq = { id: string; question_az: string; question_en: string; answer_az: string; answer_en: string; sort_order: number; is_active: boolean };
type Review = { id: string; author_az: string; author_en: string; role_az: string | null; role_en: string | null; rating: number; text_az: string | null; text_en: string | null; is_published: boolean };

function FaqForm({ f }: { f?: Faq }) {
  return (
    <form action={saveFaq} className="grid gap-3 md:grid-cols-2">
      {f && <input type="hidden" name="id" value={f.id} />}
      <label className="text-sm">Sual (AZ)<input name="question_az" defaultValue={f?.question_az} required maxLength={300} className={inputCls} /></label>
      <label className="text-sm">Sual (EN)<input name="question_en" defaultValue={f?.question_en} required maxLength={300} className={inputCls} /></label>
      <label className="text-sm">Cavab (AZ)<textarea name="answer_az" defaultValue={f?.answer_az} required rows={2} maxLength={1500} className={inputCls} /></label>
      <label className="text-sm">Cavab (EN)<textarea name="answer_en" defaultValue={f?.answer_en} required rows={2} maxLength={1500} className={inputCls} /></label>
      <label className="text-sm">Sıra<input name="sort_order" type="number" defaultValue={f?.sort_order ?? 0} className={inputCls} /></label>
      <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={f?.is_active ?? true} className="h-4 w-4 accent-brand" /> Saytda göstər</label>
      <div><button className={btnCls}>{f ? "Yadda saxla" : "Əlavə et"}</button></div>
    </form>
  );
}

function ReviewForm({ r }: { r?: Review }) {
  return (
    <form action={saveReview} className="grid gap-3 md:grid-cols-2">
      {r && <input type="hidden" name="id" value={r.id} />}
      <label className="text-sm">Ad (AZ)<input name="author_az" defaultValue={r?.author_az} required maxLength={80} className={inputCls} /></label>
      <label className="text-sm">Ad (EN)<input name="author_en" defaultValue={r?.author_en} required maxLength={80} className={inputCls} /></label>
      <label className="text-sm">Qeyd (AZ)<input name="role_az" defaultValue={r?.role_az ?? ""} maxLength={100} className={inputCls} /></label>
      <label className="text-sm">Qeyd (EN)<input name="role_en" defaultValue={r?.role_en ?? ""} maxLength={100} className={inputCls} /></label>
      <label className="text-sm">Rəy (AZ)<textarea name="text_az" defaultValue={r?.text_az ?? ""} rows={2} maxLength={600} className={inputCls} /></label>
      <label className="text-sm">Rəy (EN)<textarea name="text_en" defaultValue={r?.text_en ?? ""} rows={2} maxLength={600} className={inputCls} /></label>
      <label className="text-sm">Reytinq (1-5)<input name="rating" type="number" min={1} max={5} defaultValue={r?.rating ?? 5} required className={inputCls} /></label>
      <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="is_published" defaultChecked={r?.is_published ?? false} className="h-4 w-4 accent-brand" /> Dərc et</label>
      <div><button className={btnCls}>{r ? "Yadda saxla" : "Əlavə et"}</button></div>
    </form>
  );
}

export default async function ContentAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const { ok, err } = await searchParams;
  const { supabase } = await requireAdmin();
  const [{ data: faqs }, { data: reviews }, { data: contact }] = await Promise.all([
    supabase.from("faqs").select("*").order("sort_order"),
    supabase.from("reviews").select("*").order("rating", { ascending: false }),
    supabase.from("site_settings").select("value").eq("key", "contact").maybeSingle(),
  ]);
  const c = (contact?.value ?? {}) as { phone?: string; email?: string; whatsapp?: string };

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-extrabold">FAQ və əlaqə</h1>
      <Flash ok={ok} err={err} />

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold">Əlaqə məlumatı</h2>
        <form action={saveContact} className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="text-sm">Telefon<input name="phone" defaultValue={c.phone} maxLength={40} className={inputCls} /></label>
          <label className="text-sm">E-poçt<input name="email" type="email" defaultValue={c.email} maxLength={120} className={inputCls} /></label>
          <label className="text-sm">WhatsApp nömrəsi<input name="whatsapp" defaultValue={c.whatsapp} maxLength={40} className={inputCls} /></label>
          <div><button className={btnCls}>Yadda saxla</button></div>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Tez-tez verilən suallar</h2>
        <div className="space-y-4">
          {(faqs as Faq[] | null ?? []).map((f) => (
            <div key={f.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <FaqForm f={f} />
              <form action={deleteFaq} className="mt-3">
                <input type="hidden" name="id" value={f.id} />
                <ConfirmButton message="Sual silinsin?" className={btnDanger}>Sil</ConfirmButton>
              </form>
            </div>
          ))}
          <details className="rounded-2xl bg-white p-5 shadow-sm"><summary className="cursor-pointer font-bold">+ Yeni sual</summary><div className="mt-4"><FaqForm /></div></details>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Rəylər</h2>
        <div className="space-y-4">
          {(reviews as Review[] | null ?? []).map((r) => (
            <div key={r.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <ReviewForm r={r} />
              <form action={deleteReview} className="mt-3">
                <input type="hidden" name="id" value={r.id} />
                <ConfirmButton message="Rəy silinsin?" className={btnDanger}>Sil</ConfirmButton>
              </form>
            </div>
          ))}
          <details className="rounded-2xl bg-white p-5 shadow-sm"><summary className="cursor-pointer font-bold">+ Yeni rəy</summary><div className="mt-4"><ReviewForm /></div></details>
        </div>
      </section>
    </div>
  );
}
