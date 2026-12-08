import Link from "next/link";
import { requestReset } from "../actions";

export const metadata = { title: "Parolu təyin et" };

export default async function Forgot({ searchParams }: { searchParams: Promise<{ sent?: string; bad?: string; limit?: string }> }) {
  const { sent, bad, limit } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form action={requestReset} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
        <h1 className="text-2xl font-extrabold">Parolu təyin et</h1>
        {sent && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">Əgər bu e-poçt qeydiyyatdadırsa, link göndərildi.</p>}
        {limit && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">E-poçt limiti dolub. Bir saat sonra bir dəfə yenidən cəhd edin.</p>}
        {bad && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">Link etibarsızdır və ya vaxtı bitib. Yenidən sorğu göndərin.</p>}
        <label className="block text-sm">
          <span className="mb-1 block font-medium">E-poçt</span>
          <input name="email" type="email" required className="w-full rounded-xl border border-ink/15 px-4 py-3" />
        </label>
        <button className="w-full rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">Link göndər</button>
        <Link href="/admin/login" className="block text-center text-sm text-ink/60 underline">Girişə qayıt</Link>
      </form>
    </main>
  );
}
