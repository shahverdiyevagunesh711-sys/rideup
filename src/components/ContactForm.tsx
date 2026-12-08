"use client";

import { useState } from "react";
import { sendInquiry } from "@/app/(site)/actions";
import type { Dict } from "@/lib/i18n";

export default function ContactForm({ dict, failed }: { dict: Dict["contact"]; failed: string }) {
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) || message.trim().length < 5) {
      setError(dict.required);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await sendInquiry({ name, contact: email, message, website: honeypot });
      if (res.ok) setSent(true);
      else setError(failed);
    } catch {
      setError(failed);
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-xl border border-ink/15 bg-white px-4 py-3";

  if (sent) {
    return (
      <p role="status" className="rounded-2xl bg-soft p-5 font-medium">
        {dict.sent}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">{dict.name}</span>
        <input className={input} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">{dict.email}</span>
        <input type="email" className={input} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">{dict.message}</span>
        <textarea rows={5} className={input} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="rounded-full bg-brand px-7 py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
        {dict.send}
      </button>
    </form>
  );
}
