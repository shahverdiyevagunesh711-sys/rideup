"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const num = (f: FormData, k: string) => Number(String(f.get(k) ?? "").replace(",", "."));
const bool = (f: FormData, k: string) => f.get(k) === "on";

function back(path: string, msg: { ok?: string; err?: string }): never {
  const p = new URLSearchParams();
  if (msg.ok) p.set("ok", msg.ok);
  if (msg.err) p.set("err", msg.err);
  redirect(`${path}?${p.toString()}`);
}

// ---------- auth ----------
export async function login(formData: FormData) {
  const email = str(formData, "email", 200);
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect("/admin/login?error=1");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    redirect("/admin/login?error=1");
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- vehicle types & prices ----------
export async function saveVehicleType(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 20);
  const prices = ["per_minute", "per_hour", "per_day"].map((k) => num(formData, k));
  if (prices.some((p) => !Number.isFinite(p) || p < 0 || p > 10000)) back("/admin/vehicles", { err: "Qiymət düzgün deyil." });
  if (!str(formData, "name_az") || !str(formData, "name_en")) back("/admin/vehicles", { err: "Ad boş ola bilməz." });

  const { error } = await supabase
    .from("vehicle_types")
    .update({
      name_az: str(formData, "name_az", 100),
      name_en: str(formData, "name_en", 100),
      tagline_az: str(formData, "tagline_az", 150),
      tagline_en: str(formData, "tagline_en", 150),
      description_az: str(formData, "description_az", 1000),
      description_en: str(formData, "description_en", 1000),
      is_active: bool(formData, "is_active"),
    })
    .eq("id", id);
  const { error: e2 } = await supabase
    .from("prices")
    .update({ per_minute: prices[0], per_hour: prices[1], per_day: prices[2] })
    .eq("vehicle_type", id);
  if (error || e2) back("/admin/vehicles", { err: "Yadda saxlanmadı." });
  revalidatePath("/admin/vehicles");
  back("/admin/vehicles", { ok: "Yadda saxlanıldı." });
}

export async function uploadVehicleImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 20);
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) back("/admin/vehicles", { err: "Şəkil seçin." });
  const f = file as File;
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[f.type];
  if (!ext) back("/admin/vehicles", { err: "Yalnız JPG, PNG və ya WEBP." });
  if (f.size > 3 * 1024 * 1024) back("/admin/vehicles", { err: "Şəkil 3 MB-dan böyük ola bilməz." });

  const path = `${id}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("vehicle-images").upload(path, f, { contentType: f.type });
  if (error) back("/admin/vehicles", { err: "Şəkil yüklənmədi." });
  const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
  await supabase.from("vehicle_types").update({ image_url: data.publicUrl }).eq("id", id);
  revalidatePath("/admin/vehicles");
  back("/admin/vehicles", { ok: "Şəkil yeniləndi." });
}

// ---------- stations ----------
const TYPES = ["bike", "ebike", "escooter"] as const;

function readStation(formData: FormData) {
  const lat = num(formData, "lat");
  const lng = num(formData, "lng");
  const capacity = Math.round(num(formData, "capacity"));
  const name = str(formData, "name", 120);
  if (!name) return { error: "Ad boş ola bilməz." };
  if (!(lat >= -90 && lat <= 90) || !(lng >= -180 && lng <= 180)) return { error: "Koordinat düzgün deyil." };
  if (!(capacity >= 1 && capacity <= 60)) return { error: "Tutum 1-60 arası olmalıdır." };
  const counts = TYPES.map((t) => Math.round(num(formData, `inv_${t}`) || 0));
  if (counts.some((c) => c < 0 || c > capacity)) return { error: "Nəqliyyat sayı tutumdan çox ola bilməz." };
  return {
    station: { name, district: str(formData, "district", 80) || null, lat, lng, capacity, is_active: bool(formData, "is_active") },
    counts,
  };
}

export async function saveStation(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 60);
  const parsed = readStation(formData);
  const target = id ? `/admin/stations/${id}` : "/admin/stations";
  if ("error" in parsed) back(target, { err: parsed.error });
  const { station, counts } = parsed as { station: Record<string, unknown>; counts: number[] };

  let stationId = id;
  if (id) {
    const { error } = await supabase.from("stations").update(station).eq("id", id);
    if (error) back(target, { err: "Yadda saxlanmadı." });
  } else {
    const { data, error } = await supabase.from("stations").insert(station).select("id").single();
    if (error || !data) back("/admin/stations", { err: "Dayanacaq əlavə olunmadı." });
    stationId = data!.id;
  }
  const rows = TYPES.map((t, i) => ({ station_id: stationId, vehicle_type: t, available: counts[i], updated_at: new Date().toISOString() }));
  await supabase.from("station_inventory").upsert(rows, { onConflict: "station_id,vehicle_type" });
  revalidatePath("/admin/stations");
  back("/admin/stations", { ok: "Dayanacaq yadda saxlanıldı." });
}

export async function deleteStation(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 60);
  const { error } = await supabase.from("stations").delete().eq("id", id);
  if (error) back("/admin/stations", { err: "Silinmədi (bu dayanacağa bağlı rezervasiya ola bilər). Əvəzində passiv edin." });
  revalidatePath("/admin/stations");
  back("/admin/stations", { ok: "Dayanacaq silindi." });
}

/** CSV columns: name,district,lat,lng,capacity,bike,ebike,escooter */
export async function importStations(formData: FormData) {
  const { supabase } = await requireAdmin();
  const file = formData.get("csv");
  if (!(file instanceof File) || file.size === 0) back("/admin/stations", { err: "CSV faylı seçin." });
  if ((file as File).size > 200 * 1024) back("/admin/stations", { err: "Fayl 200 KB-dan böyük ola bilməz." });

  const text = (await (file as File).text()).replace(/^﻿/, "");
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines[0]?.toLowerCase().startsWith("name")) lines.shift();
  if (lines.length === 0 || lines.length > 500) back("/admin/stations", { err: "CSV 1-500 sətir olmalıdır." });

  const rows: { station: Record<string, unknown>; counts: number[] }[] = [];
  for (const [i, line] of lines.entries()) {
    const c = line.split(",").map((x) => x.trim());
    const [name, district, lat, lng, cap, b, e, s] = c;
    const capacity = Number(cap);
    const counts = [Number(b), Number(e), Number(s)];
    if (
      !name || c.length < 8 ||
      !(Number(lat) >= -90 && Number(lat) <= 90) || !(Number(lng) >= -180 && Number(lng) <= 180) ||
      !(capacity >= 1 && capacity <= 60) || counts.some((n) => !Number.isInteger(n) || n < 0 || n > capacity)
    ) {
      back("/admin/stations", { err: `Sətir ${i + 1} düzgün deyil.` });
    }
    rows.push({ station: { name: name.slice(0, 120), district: district.slice(0, 80) || null, lat: Number(lat), lng: Number(lng), capacity }, counts });
  }

  const { data, error } = await supabase.from("stations").insert(rows.map((r) => r.station)).select("id");
  if (error || !data) back("/admin/stations", { err: "İdxal alınmadı." });
  const inv = data!.flatMap((d, i) => TYPES.map((t, k) => ({ station_id: d.id, vehicle_type: t, available: rows[i].counts[k] })));
  await supabase.from("station_inventory").insert(inv);
  revalidatePath("/admin/stations");
  back("/admin/stations", { ok: `${data!.length} dayanacaq idxal olundu.` });
}

// ---------- reservations ----------
export async function updateReservation(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 60);
  const status = str(formData, "status", 20);
  const payment = str(formData, "payment_status", 20);
  if (!["pending", "confirmed", "cancelled", "completed"].includes(status) || !["unpaid", "paid", "refunded"].includes(payment)) {
    back("/admin/reservations", { err: "Status düzgün deyil." });
  }
  const { error } = await supabase
    .from("reservations")
    .update({ status, payment_status: payment, admin_note: str(formData, "admin_note", 500) || null })
    .eq("id", id);
  if (error) back("/admin/reservations", { err: "Yadda saxlanmadı." });
  revalidatePath("/admin/reservations");
  back("/admin/reservations", { ok: "Rezervasiya yeniləndi." });
}

// ---------- inquiries ----------
export async function toggleInquiry(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("inquiries").update({ is_read: formData.get("read") === "1" }).eq("id", str(formData, "id", 60));
  revalidatePath("/admin/inquiries");
  redirect("/admin/inquiries");
}

export async function deleteInquiry(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("inquiries").delete().eq("id", str(formData, "id", 60));
  revalidatePath("/admin/inquiries");
  back("/admin/inquiries", { ok: "Mesaj silindi." });
}

// ---------- content ----------
export async function saveFaq(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 60);
  const row = {
    question_az: str(formData, "question_az", 300),
    question_en: str(formData, "question_en", 300),
    answer_az: str(formData, "answer_az", 1500),
    answer_en: str(formData, "answer_en", 1500),
    sort_order: Math.round(num(formData, "sort_order") || 0),
    is_active: bool(formData, "is_active"),
  };
  if (!row.question_az || !row.question_en || !row.answer_az || !row.answer_en) back("/admin/content", { err: "Bütün sahələri doldurun." });
  const { error } = id ? await supabase.from("faqs").update(row).eq("id", id) : await supabase.from("faqs").insert(row);
  if (error) back("/admin/content", { err: "Yadda saxlanmadı." });
  revalidatePath("/admin/content");
  back("/admin/content", { ok: "Sual yadda saxlanıldı." });
}

export async function deleteFaq(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("faqs").delete().eq("id", str(formData, "id", 60));
  revalidatePath("/admin/content");
  back("/admin/content", { ok: "Sual silindi." });
}

export async function saveReview(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id", 60);
  const rating = Math.round(num(formData, "rating"));
  const row = {
    author_az: str(formData, "author_az", 80),
    author_en: str(formData, "author_en", 80),
    role_az: str(formData, "role_az", 100) || null,
    role_en: str(formData, "role_en", 100) || null,
    rating,
    text_az: str(formData, "text_az", 600) || null,
    text_en: str(formData, "text_en", 600) || null,
    is_published: bool(formData, "is_published"),
  };
  if (!row.author_az || !row.author_en || !(rating >= 1 && rating <= 5)) back("/admin/content", { err: "Ad və reytinq (1-5) tələb olunur." });
  const { error } = id ? await supabase.from("reviews").update(row).eq("id", id) : await supabase.from("reviews").insert(row);
  if (error) back("/admin/content", { err: "Yadda saxlanmadı." });
  revalidatePath("/admin/content");
  back("/admin/content", { ok: "Rəy yadda saxlanıldı." });
}

export async function deleteReview(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("reviews").delete().eq("id", str(formData, "id", 60));
  revalidatePath("/admin/content");
  back("/admin/content", { ok: "Rəy silindi." });
}

export async function saveContact(formData: FormData) {
  const { supabase } = await requireAdmin();
  const value = {
    phone: str(formData, "phone", 40),
    email: str(formData, "email", 120),
    whatsapp: str(formData, "whatsapp", 40),
  };
  const { error } = await supabase.from("site_settings").upsert({ key: "contact", value, is_public: true }, { onConflict: "key" });
  if (error) back("/admin/content", { err: "Yadda saxlanmadı." });
  revalidatePath("/admin/content");
  back("/admin/content", { ok: "Əlaqə məlumatı yadda saxlanıldı." });
}

export async function requestReset(formData: FormData) {
  const email = str(formData, "email", 200);
  const { headers } = await import("next/headers");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const supabase = await createClient();
  // Cavab həmişə eynidir: hesabın olub-olmadığı bilinməsin.
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${proto}://${host}/admin/auth/callback` });
  if (error?.status === 429) redirect("/admin/forgot?limit=1");
  redirect("/admin/forgot?sent=1");
}

export async function setPassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const again = String(formData.get("again") ?? "");
  if (password.length < 12) redirect("/admin/reset?err=short");
  if (password !== again) redirect("/admin/reset?err=match");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/admin/reset?err=fail");
  await supabase.auth.signOut();
  redirect("/admin/login?done=1");
}
