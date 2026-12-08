export type Locale = "az" | "en";
export type VehicleType = "bike" | "ebike" | "escooter";

export type Localized = Record<Locale, string>;

export interface Vehicle {
  id: VehicleType;
  name: Localized;
  tagline: Localized;
  description: Localized;
  image: string;
  imageAlt: Localized;
  specs: { label: Localized; value: Localized }[];
  electric: boolean;
}

export interface Price {
  vehicle: VehicleType;
  perMinute: number;
  perHour: number;
  perDay: number;
}

export interface Station {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  /** Currently docked vehicles by type. Total capacity is 10-15 per station. */
  available: Record<VehicleType, number>;
  capacity: number;
}

export interface FaqItem {
  q: Localized;
  a: Localized;
}

export interface Review {
  id: string;
  author: Localized;
  role: Localized;
  rating: number;
  text: Localized;
}
