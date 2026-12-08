import Link from "next/link";
import { login } from "../actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; done?: string }> }) {
  const { error, done } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form action={login} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
        <h1 className="text-2xl font-extrabold">
          Ride<span className="text-brand">Up</span> panel
        </h1>
        {done && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">Parol təyin olundu. İndi daxil ola bilərsiniz.</p>}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            E-poçt və ya parol yanlışdır.
          </p>
        )}
        <label className="block text-sm">
          <span className="mb-1 block font-medium">E-poçt</span>
          <input name="email" type="email" required autoComplete="username" className="w-full rounded-xl border border-ink/15 px-4 py-3" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Parol</span>
          <input name="password" type="password" required autoComplete="current-password" className="w-full rounded-xl border border-ink/15 px-4 py-3" />
        </label>
        <button className="w-full rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">Daxil ol</button>
        <Link href="/admin/forgot" className="block text-center text-sm text-ink/60 underline">Parolu unutmusunuz / ilk dəfə təyin et</Link>
      </form>
    </main>
  );
}
