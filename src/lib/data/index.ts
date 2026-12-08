// Single entry point for all site data. Reads from the database (public, read-only,
// protected by Row Level Security). Components never talk to the database directly.
import { createPublicClient } from "../supabase/public";
import type { FaqItem, Price, Review, Station, Vehicle, VehicleType } from "../types";

const TYPES: VehicleType[] = ["bike", "ebike", "escooter"];

function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error || res.data === null) throw new Error(`Could not load ${what}`);
  return res.data;
}

export async function getVehicles(): Promise<Vehicle[]> {
  const db = createPublicClient();
  const rows = must(await db.from("vehicle_types").select("*").eq("is_active", true).order("sort_order"), "vehicles");
  return rows.map((r) => ({
    id: r.id as VehicleType,
    name: { az: r.name_az, en: r.name_en },
    tagline: { az: r.tagline_az ?? "", en: r.tagline_en ?? "" },
    description: { az: r.description_az ?? "", en: r.description_en ?? "" },
    image: r.image_url ?? "",
    imageAlt: { az: r.image_alt_az ?? r.name_az, en: r.image_alt_en ?? r.name_en },
    specs: Array.isArray(r.specs) ? r.specs : [],
    electric: r.electric,
  }));
}

export async function getPrices(): Promise<Price[]> {
  const db = createPublicClient();
  const rows = must(await db.from("prices").select("*"), "prices");
  return rows.map((r) => ({
    vehicle: r.vehicle_type as VehicleType,
    perMinute: Number(r.per_minute),
    perHour: Number(r.per_hour),
    perDay: Number(r.per_day),
  }));
}

export async function getStations(): Promise<Station[]> {
  const db = createPublicClient();
  const [st, inv] = await Promise.all([
    db.from("stations").select("id,name,district,lat,lng,capacity").eq("is_active", true).order("name").limit(2000),
    db.from("station_inventory").select("station_id,vehicle_type,available").limit(10000),
  ]);
  const stations = must(st, "stations");
  const byStation = new Map<string, Record<VehicleType, number>>();
  for (const r of must(inv, "inventory")) {
    const cur = byStation.get(r.station_id) ?? { bike: 0, ebike: 0, escooter: 0 };
    if (TYPES.includes(r.vehicle_type as VehicleType)) cur[r.vehicle_type as VehicleType] = r.available;
    byStation.set(r.station_id, cur);
  }
  return stations.map((s) => ({
    id: s.id,
    name: s.name,
    district: s.district ?? "",
    lat: s.lat,
    lng: s.lng,
    capacity: s.capacity,
    available: byStation.get(s.id) ?? { bike: 0, ebike: 0, escooter: 0 },
  }));
}

export async function getFaq(): Promise<FaqItem[]> {
  const db = createPublicClient();
  const rows = must(await db.from("faqs").select("*").eq("is_active", true).order("sort_order"), "faq");
  return rows.map((r) => ({
    q: { az: r.question_az, en: r.question_en },
    a: { az: r.answer_az, en: r.answer_en },
  }));
}

export async function getReviews(): Promise<Review[]> {
  const db = createPublicClient();
  const rows = must(await db.from("reviews").select("*").eq("is_published", true), "reviews");
  return rows.map((r) => ({
    id: r.id,
    author: { az: r.author_az, en: r.author_en },
    role: { az: r.role_az ?? "", en: r.role_en ?? "" },
    rating: r.rating,
    text: { az: r.text_az ?? "", en: r.text_en ?? "" },
  }));
}

export interface ContactInfo {
  phone: string;
  email: string;
  whatsapp: string;
}

export async function getContact(): Promise<ContactInfo> {
  const db = createPublicClient();
  const res = await db.from("site_settings").select("value").eq("key", "contact").eq("is_public", true).maybeSingle();
  const v = (res.data?.value ?? {}) as Partial<ContactInfo>;
  return { phone: v.phone ?? "", email: v.email ?? "", whatsapp: v.whatsapp ?? "" };
}
