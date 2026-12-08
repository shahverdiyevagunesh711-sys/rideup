// Mock (uydurma) data. Components must NOT import this file directly.
// Use the functions from "@/lib/data" so the source can be swapped later.
import type { FaqItem, Price, Review, Station, Vehicle } from "../types";

export const vehicles: Vehicle[] = [
  {
    id: "bike",
    name: { az: "Şəhər velosipedi", en: "City bike" },
    tagline: { az: "Rahat və sakit gəzinti", en: "Easy, relaxed rides" },
    description: {
      az: "Səyahət və gündəlik gediş-gəliş üçün yüngül, rahat oturacaqlı şəhər velosipedi. Dəniz kənarı və park yolları üçün idealdır.",
      en: "A light city bike with a comfortable seat for everyday trips and leisure rides. Ideal for the seaside promenade and park paths.",
    },
    image: "/images/bike.jpg",
    imageAlt: {
      az: "Dəniz kənarında velosiped sürən şəxs",
      en: "A person riding a bike by the water",
    },
    specs: [
      { label: { az: "Dişli", en: "Gears" }, value: { az: "3 sürət", en: "3 speeds" } },
      { label: { az: "Səbət", en: "Basket" }, value: { az: "Var", en: "Included" } },
      { label: { az: "İşıq", en: "Lights" }, value: { az: "Ön və arxa", en: "Front & rear" } },
    ],
    electric: false,
  },
  {
    id: "ebike",
    name: { az: "Elektrik velosiped", en: "Electric bike" },
    tagline: { az: "Yoxuşda belə yüngül", en: "Effortless, even uphill" },
    description: {
      az: "Pedala kömək edən elektrik mühərriki ilə yoxuşları asanlıqla qalxın. Uzun məsafələr üçün ən yaxşı seçimdir.",
      en: "A pedal-assist motor helps you tackle hills with ease. The best choice for longer distances.",
    },
    image: "/images/ebike.jpg",
    imageAlt: {
      az: "Elektrik velosiped sürən qadın",
      en: "A woman riding an electric bike",
    },
    specs: [
      { label: { az: "Məsafə", en: "Range" }, value: { az: "60 km-ə qədər", en: "Up to 60 km" } },
      { label: { az: "Sürət", en: "Top speed" }, value: { az: "25 km/s", en: "25 km/h" } },
      { label: { az: "Rejim", en: "Mode" }, value: { az: "Pedal köməyi", en: "Pedal assist" } },
    ],
    electric: true,
  },
  {
    id: "escooter",
    name: { az: "Elektrik skuter", en: "Electric scooter" },
    tagline: { az: "Ən sürətli yol", en: "The fastest way around" },
    description: {
      az: "Qısa məsafələr və tıxac zamanı sürətli hərəkət üçün yığcam elektrik skuteri. Dayanacaqdan götürün, istənilən dayanacağa qaytarın.",
      en: "A compact electric scooter for quick trips and beating traffic. Pick it up at one station, drop it at any other.",
    },
    image: "/images/scooter.jpg",
    imageAlt: {
      az: "Elektrik skuter sürən qadın",
      en: "A woman riding an electric scooter",
    },
    specs: [
      { label: { az: "Məsafə", en: "Range" }, value: { az: "30 km-ə qədər", en: "Up to 30 km" } },
      { label: { az: "Sürət", en: "Top speed" }, value: { az: "25 km/s", en: "25 km/h" } },
      { label: { az: "Çəki", en: "Weight" }, value: { az: "15 kq", en: "15 kg" } },
    ],
    electric: true,
  },
];

export const prices: Price[] = [
  { vehicle: "bike", perMinute: 0.15, perHour: 6, perDay: 25 },
  { vehicle: "ebike", perMinute: 0.25, perHour: 10, perDay: 40 },
  { vehicle: "escooter", perMinute: 0.3, perHour: 12, perDay: 45 },
];

// Approximate central-Baku coordinates, mock station names.
const named: [string, string, number, number][] = [
  ["Dənizkənarı Milli Park", "Səbail", 40.3727, 49.8469],
  ["Fəvvarələr meydanı", "Səbail", 40.3735, 49.8372],
  ["İçərişəhər", "Səbail", 40.3664, 49.8374],
  ["28 May", "Nəsimi", 40.3797, 49.8483],
  ["Gənclik", "Nəsimi", 40.4001, 49.8517],
  ["Nizami küçəsi", "Səbail", 40.3792, 49.8446],
  ["Nərimanov", "Nərimanov", 40.4066, 49.8697],
  ["Əhmədli", "Xətai", 40.3869, 49.9173],
  ["Dədə Qorqud parkı", "Nərimanov", 40.4117, 49.8716],
  ["Yasamal", "Yasamal", 40.3911, 49.8191],
  ["Neftçilər", "Nizami", 40.3897, 49.9013],
  ["Elmlər Akademiyası", "Nəsimi", 40.3977, 49.8308],
  ["Xətai", "Xətai", 40.3845, 49.8728],
  ["Bayıl", "Səbail", 40.3474, 49.8307],
  ["Aeroport yolu", "Binəqədi", 40.4272, 49.9187],
  ["Bakıxanov", "Sabunçu", 40.4262, 49.9724],
  ["Nobel prospekti", "Xəzər", 40.4182, 50.0121],
  ["Zığ yolu", "Suraxanı", 40.3993, 49.9792],
  ["Memar Əcəmi", "Nəsimi", 40.4042, 49.8143],
  ["Hövsan yolu", "Suraxanı", 40.3721, 49.9672],
  ["Dərnəgül", "Nəsimi", 40.4177, 49.8328],
  ["Badamdar", "Səbail", 40.3641, 49.8193],
  ["20 Yanvar", "Nərimanov", 40.4122, 49.8076],
  ["Qara Qarayev", "Nizami", 40.4263, 49.9326],
];

function seeded(n: number) {
  // Small deterministic pseudo-random generator (mock data only)
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function buildStation(i: number, name: string, district: string, lat: number, lng: number): Station {
  const capacity = 10 + Math.floor(seeded(i + 1) * 6); // 10-15
  const docked = Math.max(0, capacity - Math.floor(seeded(i + 50) * 5));
  const e = Math.floor(docked * (0.25 + seeded(i + 7) * 0.2));
  const s = Math.floor(docked * (0.25 + seeded(i + 13) * 0.25));
  const b = Math.max(0, docked - e - s);
  return {
    id: `st-${String(i + 1).padStart(3, "0")}`,
    name,
    district,
    lat,
    lng,
    capacity,
    available: { bike: b, ebike: e, escooter: s },
  };
}

const districts = ["Səbail", "Nəsimi", "Yasamal", "Nərimanov", "Xətai", "Nizami", "Binəqədi"];

export const stations: Station[] = [
  ...named.map(([n, d, la, ln], i) => buildStation(i, n, d, la, ln)),
  ...Array.from({ length: 40 }, (_, k) => {
    const i = named.length + k;
    const lat = 40.385 + seeded(i + 100) * 0.05;
    const lng = 49.8 + seeded(i + 200) * 0.12;
    return buildStation(i, `Dayanacaq ${String(i + 1).padStart(2, "0")}`, districts[Math.floor(seeded(i + 300) * districts.length)], lat, lng);
  }),
];

export const faq: FaqItem[] = [
  {
    q: { az: "Kirayə götürmək üçün neçə yaşım olmalıdır?", en: "How old do I need to be to rent?" },
    a: { az: "Minimum yaş həddi 16-dır. Rezervasiya zamanı yaşınızı təsdiq edirsiniz.", en: "The minimum age is 16. You confirm your age when you book." },
  },
  {
    q: { az: "Girov və ya sənəd tələb olunurmu?", en: "Do I need a deposit or ID?" },
    a: { az: "Xeyr. Girov və sənəd tələb olunmur. Yalnız qeydiyyatdan keçməyiniz kifayətdir.", en: "No. There is no deposit and no document is required. You only need to register." },
  },
  {
    q: { az: "Nəqliyyatı harada qaytarmalıyam?", en: "Where do I return the vehicle?" },
    a: { az: "İstənilən RideUp dayanacağında. Xəritədə boş yer olan dayanacaqları görə bilərsiniz.", en: "At any RideUp station. The map shows which stations have free spaces." },
  },
  {
    q: { az: "Qiymət necə hesablanır?", en: "How is the price calculated?" },
    a: { az: "Qiymət dəqiqə, saat və gün üzrə hesablanır. Kalkulyatorda müddəti seçib məbləği öncədən görə bilərsiniz.", en: "Pricing is per minute, hour and day. Use the calculator to see the cost in advance." },
  },
  {
    q: { az: "Ödəniş necə aparılır?", en: "How do I pay?" },
    a: { az: "Bank kartı ilə onlayn ödəniş edilir. Kart məlumatları saytda saxlanmır, ödəniş təhlükəsiz ödəniş səhifəsində aparılır.", en: "You pay online by bank card. Card details are not stored on the site; payment is made on a secure payment page." },
  },
  {
    q: { az: "Nəqliyyat xarab olsa və ya itsə nə etməliyəm?", en: "What if a vehicle breaks or is lost?" },
    a: { az: "Əlaqə səhifəsindəki nömrə və ya e-poçt vasitəsilə bizimlə dərhal əlaqə saxlayın. Qaydalar hadisəyə görə dəyişə bilər.", en: "Contact us right away using the phone or email on the Contact page. Rules may vary depending on the incident." },
  },
];

export const reviews: Review[] = [
  {
    id: "r1",
    author: { az: "Turist, nümunə rəy", en: "Visitor, sample review" },
    role: { az: "Dənizkənarı Milli Park", en: "Seaside Boulevard" },
    rating: 5,
    text: { az: "Dayanacağı xəritədə tapıb dəqiqələr içində yola çıxdım. Çox rahatdır.", en: "I found a station on the map and was riding within minutes. Very convenient." },
  },
  {
    id: "r2",
    author: { az: "Sakin, nümunə rəy", en: "Resident, sample review" },
    role: { az: "Gündəlik istifadəçi", en: "Daily commuter" },
    rating: 5,
    text: { az: "İşə elektrik skuterlə gedirəm. Girov olmaması böyük üstünlükdür.", en: "I commute by electric scooter. No deposit is a big advantage." },
  },
  {
    id: "r3",
    author: { az: "Tələbə, nümunə rəy", en: "Student, sample review" },
    role: { az: "Həftəsonu gəzintisi", en: "Weekend rides" },
    rating: 4,
    text: { az: "Qiymətlər aydındır, dəqiqəlik ödəniş əlverişlidir.", en: "Prices are clear and pay-per-minute is handy." },
  },
];
