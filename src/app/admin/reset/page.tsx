import { redirect } from "next/navigation";
import { setPassword } from "../actions";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Yeni parol" };

const msgs: Record<string, string> = {
  short: "Parol ən azı 12 simvol olmalıdır.",
  match: "Parollar eyni deyil.",
  fail: "Parol dəyişmədi. Yenidən cəhd edin.",
};

export default async function Reset({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/forgot?bad=1");
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form action={setPassword} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
        <h1 className="text-2xl font-extrabold">Yeni parol</h1>
        {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{msgs[err] ?? msgs.fail}</p>}
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Yeni parol (min. 12 simvol)</span>
          <input name="password" type="password" required minLength={12} autoComplete="new-password" className="w-full rounded-xl border border-ink/15 px-4 py-3" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Təkrar</span>
          <input name="again" type="password" required minLength={12} autoComplete="new-password" className="w-full rounded-xl border border-ink/15 px-4 py-3" />
        </label>
        <button className="w-full rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">Parolu yadda saxla</button>
      </form>
    </main>
  );
}
