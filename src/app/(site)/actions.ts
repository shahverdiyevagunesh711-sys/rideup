"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { hasLocale, href, routes } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9\s()-]{9,16}$/;
const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

function langOf(f: FormData): Locale {
  const l = String(f.get("lang") ?? "");
  return hasLocale(l) ? l : "az";
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
}

// ---------- Contact form ----------
export async function sendInquiry(input: { name: string; contact: string; message: string; website?: string }) {
  if (input.website) return { ok: true }; // honeypot: pretend success, store nothing
  const name = String(input.name ?? "").trim();
  const contact = String(input.contact ?? "").trim();
  const message = String(input.message ?? "").trim();
  if (name.length < 2 || name.length > 100 || !EMAIL.test(contact) || contact.length > 200 || message.length < 5 || message.length > 2000) {
    return { ok: false };
  }
  const { error } = await createPublicClient().from("inquiries").insert({ name, contact, message });
  return { ok: !error };
}

// ---------- Customer account ----------
export async function registerCustomer(formData: FormData) {
  const lang = langOf(formData);
  const email = str(formData, "email");
  const password = String(formData.get("password") ?? "");
  const fullName = str(formData, "fullName", 100);
  const phone = str(formData, "phone", 30);
  const back = href(lang, routes.account);
  if (fullName.length < 3 || !EMAIL.test(email) || !PHONE.test(phone) || password.length < 10 || password.length > 72) {
    redirect(`${back}?e=invalid`);
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone },
      emailRedirectTo: `${await origin()}${back}/callback`,
    },
  });
  if (error?.status === 429) redirect(`${back}?e=limit`);
  // Same answer whether or not the address already exists (no account enumeration).
  if (error && error.status !== 422) redirect(`${back}?e=failed`);
  redirect(`${back}?m=check`);
}

export async function signInCustomer(formData: FormData) {
  const lang = langOf(formData);
  const back = href(lang, routes.account);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: str(formData, "email"),
    password: String(formData.get("password") ?? ""),
  });
  if (error) redirect(`${back}?e=${error.status === 429 ? "limit" : "wrong"}`);
  redirect(back);
}

export async function signOutCustomer(formData: FormData) {
  const lang = langOf(formData);
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(href(lang, routes.account));
}

// ---------- Reservation ----------
export async function createReservation(input: {
  vehicle: string;
  stationId: string;
  date: string; // YYYY-MM-DD (Baku time)
  time: string; // HH:MM (Baku time)
  minutes: number;
}): Promise<{ ok: true } | { ok: false; reason: "login" | "invalid" | "unavailable" | "limit" | "failed" }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, reason: "login" };

  const minutes = Math.floor(Number(input.minutes));
  const okVehicle = ["bike", "ebike", "escooter"].includes(input.vehicle);
  const okStation = /^[0-9a-f-]{36}$/i.test(input.stationId);
  const okWhen = /^\d{4}-\d{2}-\d{2}$/.test(input.date) && /^\d{2}:\d{2}$/.test(input.time);
  if (!okVehicle || !okStation || !okWhen || !(minutes >= 1 && minutes <= 14400)) return { ok: false, reason: "invalid" };

  const start = new Date(`${input.date}T${input.time}:00+04:00`);
  if (Number.isNaN(start.getTime()) || start.getTime() < Date.now() - 5 * 60_000) return { ok: false, reason: "invalid" };

  // The vehicle must exist at an active station (stock is rechecked by the admin on confirmation).
  const [st, inv] = await Promise.all([
    supabase.from("stations").select("id").eq("id", input.stationId).eq("is_active", true).maybeSingle(),
    supabase.from("station_inventory").select("available").eq("station_id", input.stationId).eq("vehicle_type", input.vehicle).maybeSingle(),
  ]);
  if (!st.data || !inv.data || inv.data.available < 1) return { ok: false, reason: "unavailable" };

  // user_id, status, payment_status and total_price are set by the database, not by this code.
  const { error } = await supabase.from("reservations").insert({
    vehicle_type: input.vehicle,
    station_id: input.stationId,
    start_at: start.toISOString(),
    duration_minutes: minutes,
  });
  if (error) return { ok: false, reason: error.message.includes("too_many") ? "limit" : "failed" };
  return { ok: true };
}
