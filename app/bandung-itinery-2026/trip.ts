// Distances and driving times: Google Maps, a weekday afternoon (Tue 15 Dec 2026).
// Chargers: the PLN-network entries of a public directory, read 15 Dec 2026. V-Green plugs are
// left out: nothing confirms they work for a BYD.

/** BYD Atto 1 Dynamic: battery, official NEDC range, fastest DC charging. */
export const CAR = { kwh: 30.08, nedc: 300, dc: 30 };
/** Fastest AC charging. */
const AC_KW = 6.6;

export type Charger = {
  name: string;
  address: string;
  /** Strongest plug. */
  kw: number;
  /** What Google Maps navigates to: coordinates, or a name it knows. */
  to: string;
  note?: string;
};

const HOTEL = "Hotel car park, ask before you plug in";
const c = (name: string, address: string, kw: number, to: string, note?: string): Charger => ({ name, address, kw, to, note });
const CH = {
  paviljoen: c("Terra Charge, De Paviljoen", "Jl. R.E. Martadinata 68", 22, "-6.9060535,107.620587"),
  newton: c("PLN Hotel Newton", "Jl. R.E. Martadinata 223", 22, "-6.914815,107.629944"),
  surapati: c("PLN One Stop Charging, Surapati", "Jl. Surapati 36", 120, "-6.898728,107.621305"),
  bragaHub: c("PLN Icon Hub, Braga Heritage", "Jl. Braga 15", 200, "-6.9200825,107.6093717"),
  balaiKota: c("Balai Kota Bandung", "Jl. Wastukencana 2", 25, "-6.913789,107.609741"),
  malaga: c("PLN Malaga Resto", "Jl. Siliwangi 1", 25, "-6.885276,107.612741"),
  rengganis: c("PLN Rengganis Campsite", "Jl. Raya Patengan, Rancabali", 22, "-7.161417,107.364287"),
  astakaia: c("PLN Astakaia", "Sindang Sari, Ciwidey", 22, "-7.104176,107.453892"),
  ciwidey: c("PLN Posko Ciwidey", "Jl. Bhayangkara, Pasirjambu", 22, "-7.104393,107.465925"),
  pangalengan: c("PLN Posko Pangalengan", "Jl. Raya Pangalengan", 22, "-7.17627,107.572329"),
  banjaran: c("PLN ULP Banjaran", "Jl. Raya Banjaran km 16", 22, "-7.035417,107.593316"),
  teuan: c("PLN Teuan Cafe & Resto", "Jl. Maribaya 11b, Lembang", 22, "-6.8146673,107.6249528"),
  lembang: c("PLN ULP Lembang", "Jl. Cijeruk, Lembang", 22, "-6.8183273,107.6220045"),
  utara: c("Daya+ ULP Bandung Utara", "Jl. Sukaasih 2, Gegerkalong", 120, "-6.878957,107.597197"),
  moxy: c("DayaGreen, Moxy Hotel", "Jl. Ir. H. Juanda 69", 22, "-6.9001942,107.6120604", HOTEL),
  fourPoints: c("DayaGreen, Four Points", "Jl. Ir. H. Juanda 46", 22, "-6.9013978,107.6124583", HOTEL),
  advent: c("PLN RS Advent", "Jl. Cihampelas 161", 22, "-6.89172,107.603159", "Walking distance from Ciwalk; the drive is longer because of one-way streets"),
  mercure: c("Starvo, Mercure City Centre", "Lengkong", 7, "-6.923877,107.611504", HOTEL),
  paskal: c("Voltron, 23 Paskal Mall", "Jl. Pasir Kaliki 25-27", 22, "-6.915233,107.594562"),
  courtyard: c("DayaGreen, Courtyard by Marriott", "Jl. Ir. H. Juanda 33", 7, "-6.9041887,107.6106052", HOTEL),
  naval: c("DayaGreen, Hotel Naval", "Jl. Sukajadi 180", 7, "-6.8844458,107.5967939", HOTEL),
  tera: c("DayaGreen, Tamansari Tera", "Jl. Tera 28", 7, "-6.9153454,107.6125905", HOTEL),
  crowne: c("DayaGreen, Crowne Plaza", "Jl. Lembong 19", 7, "-6.9168281,107.6119609", HOTEL),
  iconPlus: c("PLN Icon Plus", "Jl. Supratman 58", 22, "-6.908072,107.631205"),
  preanger: c("Starvo, Grand Hotel Preanger", "Jl. Asia Afrika", 7, "-6.920537,107.611836", HOTEL),
  hsbc: c("Wisma HSBC", "Jl. Asia Afrika 116", 22, "-6.9219,107.6119"),
  deBraga: c("Starvo, De Braga Hotel", "Jl. Braga", 7, "-6.920463,107.610226", HOTEL),
  cemerlang: c("PLN Hotel Cemerlang", "Jl. HOS Cokroaminoto 45", 22, "-6.912297,107.597774"),
  pvj: c("Parking+, Paris Van Java", "Jl. Sukajadi 131-139", 22, "-6.888577,107.596507"),
  uid: c("PLN UID Jawa Barat", "Jl. Asia Afrika 63", 22, "-6.920545,107.608166"),
  km19: c("Rest Area KM 19A", "Jakarta-Cikampek toll. DC 50 and 24 kW", 50, "Rest Area KM 19A Tol Jakarta Cikampek"),
  km39: c("Rest Area KM 39A", "Jakarta-Cikampek toll. DC 50 kW", 50, "Rest Area KM 39A Tol Jakarta Cikampek"),
  km57: c("Rest Area KM 57A", "Jakarta-Cikampek toll. DC 200 and 50 kW, AC 22 kW", 200, "Rest Area KM 57A Tol Jakarta Cikampek", "Often the longest queue on this road"),
  km72: c("Rest Area KM 72A", "Cipularang toll. DC 50 and 24 kW", 50, "-6.466612,107.444503"),
  km88: c("Travoy Rest KM 88A", "Cipularang toll. DC 24 to 200 kW, AC 22 kW", 200, "-6.601573,107.4271446", "Four ultra-fast units, the last SPKLU before Bandung"),
} satisfies Record<string, Charger>;

export type NearCharger = { charger: Charger; km: number };
const near = (charger: Charger, km: number): NearCharger => ({ charger, km });

export type PlaceId = "cihapit" | "braga" | "dago" | "kawahputih" | "rancaupas" | "patenggang" | "cileunca" | "strobilus";
export type Place = {
  name: string;
  area: string;
  /** What Google Maps should look for. */
  query: string;
  /** Where to start routes when the name finds no single place. */
  origin?: string;
  todo: string;
  hours?: string;
  /** Nearest first. */
  chargers: NearCharger[];
};

export const PLACES: Record<PlaceId, Place> = {
  cihapit: {
    name: "Pasar Cihapit",
    area: "Bandung Wetan",
    query: "Ps. Cihapit, Jl. Cihapit, Kec. Bandung Wetan, Kota Bandung",
    todo: "Eat your way through the market: Warung Bu Eha for Sundanese, Los Tjihapit for coffee and gyoza, Lotek Tjihapit on Jl. Mataram 2.",
    hours: "08.00–16.00 at Lotek Tjihapit",
    chargers: [near(CH.paviljoen, 0.5), near(CH.newton, 1.2), near(CH.surapati, 2.3)],
  },
  braga: {
    name: "Jalan Braga",
    area: "City centre",
    query: "Braga Street, Sumur Bandung, Kota Bandung",
    todo: "Walk the old street, then pick a cafe. There is a 200 kW SPKLU on the street itself if you want to charge during dinner.",
    chargers: [near(CH.bragaHub, 1.1), near(CH.balaiKota, 1.8)],
  },
  dago: {
    name: "Cafe in Dago",
    area: "North Bandung",
    query: "Cafe Dago Bandung",
    origin: "-6.885228,107.61372",
    todo: "Cafe night around Simpang Dago. Dago Pakar, with the city view, is 5 km further uphill.",
    chargers: [near(CH.malaga, 0.4), near(CH.surapati, 2.3)],
  },
  kawahputih: {
    name: "Kawah Putih",
    area: "Rancabali, Ciwidey",
    query: "Kawah Putih Ciwidey",
    todo: "The white crater lake, a shuttle ride up from the lower car park. Go first: mornings are clearer, and rain usually comes after noon.",
    hours: "07.30 or 08.00 to 17.00, sources differ",
    chargers: [near(CH.rengganis, 5.9), near(CH.astakaia, 10.4), near(CH.ciwidey, 10.9)],
  },
  rancaupas: {
    name: "Ranca Upas",
    area: "Rancabali, Ciwidey",
    query: "Ranca Upas Ciwidey",
    todo: "Feed the deer and have lunch by the meadow.",
    hours: "09.00–17.00, from 08.00 on weekends",
    chargers: [near(CH.rengganis, 5.7), near(CH.astakaia, 11.2), near(CH.ciwidey, 11.7)],
  },
  patenggang: {
    name: "Situ Patenggang",
    area: "Rancabali, Ciwidey",
    query: "Situ Patenggang",
    origin: "-7.16526,107.369782",
    todo: "The lake between the tea hills, and the last stop before the drive back.",
    chargers: [near(CH.rengganis, 4.8), near(CH.astakaia, 19.5)],
  },
  cileunca: {
    name: "Rafting, Sungai Palayangan",
    area: "Situ Cileunca, Pangalengan",
    query: "Rafting Situ Cileunca Pangalengan",
    todo: "About two hours on the river, starting from the lake. Call the operator that morning: they stop when the river is high.",
    hours: "from 08.00 with most operators",
    chargers: [near(CH.pangalengan, 4.5), near(CH.banjaran, 28.5)],
  },
  strobilus: {
    name: "Strobilus Cafe & Resto",
    area: "Cikole, Lembang",
    query: "Strobilus Cafe Lembang",
    todo: "Brunch in the pine forest on the Tangkuban Parahu road.",
    hours: "09.00–20.00, to 21.00 on weekends",
    chargers: [near(CH.teuan, 8.3), near(CH.lembang, 9.4), near(CH.utara, 18.9)],
  },
};

export type Leg = { km: number; min: number };
const LEGS: Record<string, Leg> = {
  "home-cihapit": { km: 4.6, min: 17 },
  "cihapit-braga": { km: 2.8, min: 17 },
  "cihapit-dago": { km: 3.6, min: 24 },
  "home-kawahputih": { km: 49, min: 103 },
  "kawahputih-rancaupas": { km: 0.9, min: 2 },
  "rancaupas-patenggang": { km: 7.4, min: 19 },
  "patenggang-dago": { km: 54, min: 147 },
  "patenggang-braga": { km: 49, min: 120 },
  "home-cileunca": { km: 54, min: 121 },
  "cileunca-dago": { km: 57, min: 121 },
  "cileunca-braga": { km: 48, min: 123 },
  "home-strobilus": { km: 18, min: 57 },
  "braga-charge": { km: 1.1, min: 5 },
  "dago-charge": { km: 2.3, min: 8 },
  "strobilus-charge": { km: 18.9, min: 60 },
};

/** Where the trip sleeps, to the nearest landmark. */
export const HOME = { name: "your stay", origin: "Cihampelas Walk, Jl. Cihampelas, Bandung" };

/** After each day's last stop: the fast SPKLU with the shortest way through it and on to Ciwalk. */
const CHARGE_AFTER: Partial<Record<PlaceId, { charger: Charger; home: Leg }>> = {
  braga: { charger: CH.bragaHub, home: { km: 6, min: 31 } },
  dago: { charger: CH.surapati, home: { km: 5.2, min: 19 } },
  strobilus: { charger: CH.utara, home: { km: 2.3, min: 15 } },
};

/** Every PLN-network SPKLU within about 4.5 km by road of Ciwalk, nearest first. Brand-only ones are out. */
export const NEAR_HOME: NearCharger[] = [
  near(CH.advent, 1.7),
  near(CH.pvj, 1.9),
  near(CH.moxy, 2),
  near(CH.fourPoints, 2.1),
  near(CH.naval, 2.3),
  near(CH.courtyard, 2.4),
  near(CH.surapati, 2.8),
  near(CH.balaiKota, 2.9),
  near(CH.paviljoen, 3.2),
  near(CH.tera, 3.3),
  near(CH.crowne, 3.4),
  near(CH.utara, 3.4),
  near(CH.malaga, 3.5),
  near(CH.cemerlang, 3.5),
  near(CH.preanger, 3.7),
  near(CH.hsbc, 3.9),
  near(CH.bragaHub, 4),
  near(CH.mercure, 4.1),
  near(CH.deBraga, 4.1),
  near(CH.paskal, 4.3),
  near(CH.uid, 4.4),
  near(CH.iconPlus, 4.4),
];

export type Traveller = { who: string; how: string; min: number; by: "car" | "train"; from: string; wait?: number; note?: string };
/** Where friends join the car. Google times on a Tuesday evening, 15 Dec 2026. */
export const MEET = {
  name: "LRT Bekasi Barat",
  to: "Stasiun LRT Bekasi Barat",
  time: "07.30",
  travellers: [
    { who: "From Cibubur", how: "26 km by car", min: 42, by: "car", from: "Cibubur Junction, Jakarta Timur" },
    { who: "From Jakarta Garden City", how: "15 km by taxi", min: 31, by: "car", from: "AEON Mall Jakarta Garden City", note: "No car left behind for three days" },
    {
      who: "From LRT Setiabudi",
      how: "Direct train",
      min: 42,
      by: "train",
      from: "Stasiun LRT Setiabudi",
      wait: 8,
      note: "Bekasi Line towards Jati Mulya, not the Cibubur Line",
    },
  ] satisfies Traveller[] as Traveller[],
};

/** Cibubur to Ciwalk by way of the meeting point, on the ground-level Cikampek toll. `km` is from Cibubur. */
export const DRIVE = {
  km: 152,
  /** From the meeting point, without the charging stop. */
  fromMeet: { km: 126, min: 153 },
  stops: [near(CH.km19, 32), near(CH.km39, 53), near(CH.km57, 71), near(CH.km72, 86), near(CH.km88, 102)],
  /** KM 88A: the most fast units, and only the climb to Bandung left after it. */
  pick: 4,
};

export type Night = "braga" | "dago";
export type DayTwo = "ciwidey" | "rafting";
export type Choices = { night1: Night; day2: DayTwo };
export type Stop = { id: PlaceId; place: Place; time: string; leg?: Leg; battery: number };
/** The SPKLU on the way back to the stay after the day's last stop. */
export type ChargeStop = { charger: Charger; from: Place; leg: Leg; home: Leg; battery: number; advice: string };
export type Day = { n: 1 | 2 | 3; title: string; km: number; used: number; stops: Stop[]; charge: ChargeStop; warning?: string };

/** Battery % leaving Cibubur, and on the mornings of Days 2 and 3 after charging the night before. */
const DEPART = 100;
const MORNING = 90;
/** Share of the official range to count on: hills, rain, AC and city traffic. */
const REAL_RANGE = 0.65;
const PCT_PER_KM = 100 / (CAR.nedc * REAL_RANGE);

/** Battery at each rest area, and at Ciwalk with the one stop (`arrive`) or without it (`end`). */
export const DRIVE_BATTERY = (() => {
  const at = DRIVE.stops.map((s) => DEPART - s.km * PCT_PER_KM);
  const climb = (DRIVE.km - DRIVE.stops[DRIVE.pick].km) * PCT_PER_KM;
  return { at, end: DEPART - DRIVE.km * PCT_PER_KM, arrive: Math.max(80, at[DRIVE.pick]) - climb };
})();

/** Whether to charge tonight: enough for tomorrow with 20% to spare means it can wait. */
function advise(battery: number, need: number, next: boolean) {
  const what = next ? "Tomorrow" : "The drive back by Bekasi Barat";
  const have = `You get there with about ${Math.max(0, Math.round(battery))}%. ${what} needs about ${Math.round(need)}%`;
  if (battery - need >= 20) return `${have}, so tonight is optional.`;
  // 80% would leave under 20% to spare.
  if (need > 60) return `${have}, so go past 80% tonight${next ? "" : ", or stop at KM 88B on the way"}.`;
  return `${have}. Charging to 80% takes about ${Math.round((80 - Math.max(0, battery)) * 0.6)} minutes.`;
}

export function plan({ night1, day2 }: Choices): Day[] {
  const night2: Night = night1 === "braga" ? "dago" : "braga";
  // Every day leaves from the stay and ends there, by way of a fast SPKLU.
  const day = (n: Day["n"], title: string, route: [PlaceId, string][], warning?: string): Day => {
    // Day 1 starts on what the drive from Cibubur left in the battery.
    const start = n === 1 ? DRIVE_BATTERY.arrive : MORNING;
    let prev = "home";
    let km = 0;
    const stops = route.map(([id, time]) => {
      const leg = LEGS[`${prev}-${id}`];
      km += leg.km;
      prev = id;
      return { id, time, leg, place: PLACES[id], battery: start - km * PCT_PER_KM };
    });
    const last = stops[stops.length - 1];
    const from = last.place;
    const leg = LEGS[`${last.id}-charge`];
    const { charger, home } = CHARGE_AFTER[last.id]!;
    const charge = {
      charger,
      from,
      leg,
      home,
      battery: start - (km + leg.km) * PCT_PER_KM,
      advice: "",
    };
    km += leg.km + home.km;
    return { n, title, stops, km: Math.round(km), used: km * PCT_PER_KM, charge, warning };
  };

  const days = [
    day(1, "City food and a late cafe", [["cihapit", "11.00"], [night1, "19.00"]]),
    day2 === "ciwidey"
      ? day(2, "Ciwidey highlands", [["kawahputih", "08.00"], ["rancaupas", "11.00"], ["patenggang", "13.30"], [night2, "19.00"]],
          "On 13 Dec 2026 a vehicle was hit in Desa Patengan, the village by Situ Patenggang, and one person was critically hurt. Check the road with BPBD before you drive up.")
      : day(2, "Rafting in Pangalengan", [["cileunca", "09.00"], [night2, "19.00"]],
          "Rivers south of Bandung flooded on 14 Dec 2026. Ask the operator about water level, and avoid the Dayeuhkolot road, which floods often."),
    day(3, "Brunch in the pines", [["strobilus", "10.00"]],
      "A landslide hit Desa Mekarwangi, Lembang, between 13 and 15 Dec 2026. Check the road up before you leave."),
  ];
  days.forEach((d, i) => {
    const next = days[i + 1];
    d.charge.advice = advise(d.charge.battery, next ? next.used : DRIVE.km * PCT_PER_KM, !!next);
  });
  return days;
}

/** 50 kW and up is DC. Below that the directory doesn't say, so count on slow AC. */
export const isFast = (ch: Charger) => ch.kw >= 50;

export function atCharger(ch: Charger) {
  if (isFast(ch)) return "Fast: 30 to 80% in about 30 minutes";
  const perHour = Math.round(((AC_KW * 0.9) / CAR.kwh) * 100);
  return `Slow: about ${perHour}% an hour, your car takes ${AC_KW} kW on AC`;
}

/** "08.00" minus the drive, rounded down to five minutes. */
export function leaveBy(time: string, min: number) {
  const [h, m] = time.split(".").map(Number);
  const t = Math.floor((h * 60 + m - min) / 5) * 5;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}.${String(t % 60).padStart(2, "0")}`;
}

// Google's keyless embed: a pin, or a route with live traffic. It takes one destination only.
const embed = (params: Record<string, string>) =>
  `https://www.google.com/maps?${new URLSearchParams({ ...params, output: "embed" })}`;
export const pinMap = (p: Place) => embed({ q: p.query, z: "15" });
export const routeMap = (from: string, to: string, by: Traveller["by"] = "car") =>
  embed({ saddr: from, daddr: to, dirflg: by === "car" ? "d" : "r" });
export const chargerMap = (p: Place, ch: Charger) => routeMap(p.origin ?? p.query, ch.to);

export const directions = (to: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(to)}&travelmode=driving`;

export function duration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(" ");
}
