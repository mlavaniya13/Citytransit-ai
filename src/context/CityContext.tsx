import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export interface CityInfo {
  name: string;
  lat: number;
  lng: number;
  population: number;
  metroLines: number;
  busRoutes: number;
  dailyRidership: number;
}

// minimal hard‑coded info for a handful of major cities; used for
// metrics and as default location data when we don’t know a city’s
// coordinates.  The dynamic list (loaded below) supplies *all* city names.
export const INDIAN_CITIES: CityInfo[] = [
  { name: "Chennai", lat: 13.0827, lng: 80.2707, population: 11_000_000, metroLines: 2, busRoutes: 580, dailyRidership: 4_500_000 },
  { name: "Mumbai", lat: 19.0760, lng: 72.8777, population: 21_000_000, metroLines: 3, busRoutes: 460, dailyRidership: 7_800_000 },
  { name: "Delhi", lat: 28.6139, lng: 77.2090, population: 19_000_000, metroLines: 8, busRoutes: 720, dailyRidership: 6_200_000 },
  { name: "Bangalore", lat: 12.9716, lng: 77.5946, population: 13_000_000, metroLines: 2, busRoutes: 380, dailyRidership: 3_800_000 },
  { name: "Hyderabad", lat: 17.3850, lng: 78.4867, population: 10_000_000, metroLines: 3, busRoutes: 320, dailyRidership: 3_200_000 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639, population: 15_000_000, metroLines: 1, busRoutes: 410, dailyRidership: 4_100_000 },
  { name: "Pune", lat: 18.5204, lng: 73.8567, population: 7_400_000, metroLines: 1, busRoutes: 260, dailyRidership: 1_900_000 },
];

// Basic city info used for populating the dropdown.
export interface CityBasic {
  name: string;
  state: string;
}

export interface RealTimeMetrics {
  mobilityIndex: number;
  trafficCongestion: number;
  estimatedDemand: number;
  weatherTemp: number;
  weatherCondition: string;
  humidity: number;
  airQualityIndex: number;
  activeVehicles: number;
  avgSpeed: number;
  peakHourFactor: number;
  timestamp: Date;
  hourlyDemand: { hour: number; demand: number; predicted: number }[];
  routeDemand: { route: string; current: number; predicted: number; capacity: number }[];
  alerts: { type: "warning" | "info" | "critical"; message: string; time: string }[];
  weeklyTrend: { day: string; demand: number; predicted: number }[];
}

interface CityContextType {
  selectedCity: CityInfo;
  setSelectedCity: (c: CityInfo) => void;      // still exposed for backwards compatibility
  selectCityByName: (name: string) => void;    // convenience helper with geocoding/fallbacks

  cityList: CityBasic[];                      // all known cities (may be thousands)
  citiesLoading: boolean;

  metrics: RealTimeMetrics | null;
  isLoading: boolean;
  lastUpdated: Date | null;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

function generateRealtimeMetrics(city: CityInfo): RealTimeMetrics {
  const now = new Date();
  const currentHour = now.getHours();
  const isWeekend = [0, 6].includes(now.getDay());
  const cityScale = city.dailyRidership / 5_000_000;

  // Peak hour multiplier
  let peakFactor = 1.0;
  if (currentHour >= 7 && currentHour <= 10) peakFactor = 1.6 + Math.random() * 0.3;
  else if (currentHour >= 17 && currentHour <= 20) peakFactor = 1.5 + Math.random() * 0.3;
  else if (currentHour >= 12 && currentHour <= 14) peakFactor = 1.1;
  else if (currentHour >= 22 || currentHour <= 5) peakFactor = 0.3 + Math.random() * 0.2;
  if (isWeekend) peakFactor *= 0.7;

  const weatherConditions = ["Clear", "Partly Cloudy", "Cloudy", "Light Rain", "Hot & Humid", "Overcast"];
  const weatherCondition = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
  const baseTemp = city.lat < 15 ? 32 : city.lat < 20 ? 30 : city.lat < 25 ? 28 : 26;
  const weatherTemp = baseTemp + Math.floor(Math.random() * 8 - 3);

  const routes = Array.from({ length: 8 }, (_, i) => {
    const routeId = `${city.name.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`;
    const baseDemand = Math.round((city.dailyRidership / 24 / 8) * peakFactor * (0.6 + Math.random() * 0.8));
    return {
      route: routeId,
      current: baseDemand,
      predicted: Math.round(baseDemand * (1 + (Math.random() - 0.3) * 0.2)),
      capacity: Math.round(baseDemand * (1.1 + Math.random() * 0.4)),
    };
  });

  const hourlyDemand = Array.from({ length: 24 }, (_, h) => {
    let factor = 1.0;
    if (h >= 7 && h <= 10) factor = 1.6 + Math.random() * 0.2;
    else if (h >= 17 && h <= 20) factor = 1.5 + Math.random() * 0.2;
    else if (h >= 12 && h <= 14) factor = 1.1;
    else if (h >= 22 || h <= 5) factor = 0.3;
    else factor = 0.7 + Math.random() * 0.3;
    if (isWeekend) factor *= 0.7;
    const baseDemand = Math.round((city.dailyRidership / 24) * factor * (0.9 + Math.random() * 0.2));
    return {
      hour: h,
      demand: baseDemand,
      predicted: Math.round(baseDemand * (1 + (Math.random() - 0.4) * 0.15)),
    };
  });

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weeklyTrend = days.map((day, i) => {
    const wkFactor = i >= 5 ? 0.65 : 1.0 + (Math.random() - 0.5) * 0.15;
    return {
      day,
      demand: Math.round((city.dailyRidership * wkFactor) * (0.9 + Math.random() * 0.2)),
      predicted: Math.round((city.dailyRidership * wkFactor) * (0.95 + Math.random() * 0.15)),
    };
  });

  const alertMessages: RealTimeMetrics["alerts"] = [];
  if (peakFactor > 1.5) alertMessages.push({ type: "critical", message: `High demand detected in ${city.name} - peak hour surge`, time: now.toLocaleTimeString() });
  if (weatherCondition.includes("Rain")) alertMessages.push({ type: "warning", message: `Rain expected - transport demand may increase by 15%`, time: now.toLocaleTimeString() });
  if (Math.random() > 0.6) alertMessages.push({ type: "info", message: `Route ${routes[0].route} operating at ${Math.round(80 + Math.random() * 20)}% capacity`, time: now.toLocaleTimeString() });

  return {
    mobilityIndex: Math.round(55 + peakFactor * 20 + Math.random() * 10),
    trafficCongestion: Math.round(30 + peakFactor * 25 + Math.random() * 15),
    estimatedDemand: Math.round((city.dailyRidership / 24) * peakFactor),
    weatherTemp,
    weatherCondition,
    humidity: Math.round(50 + Math.random() * 35),
    airQualityIndex: Math.round(50 + Math.random() * 150),
    activeVehicles: Math.round(city.busRoutes * peakFactor * (0.5 + Math.random() * 0.5)),
    avgSpeed: Math.round(15 + (1 - peakFactor * 0.3) * 20 + Math.random() * 8),
    peakHourFactor: peakFactor,
    timestamp: now,
    hourlyDemand,
    routeDemand: routes,
    alerts: alertMessages,
    weeklyTrend,
  };
}

export const CityProvider = ({ children }: { children: ReactNode }) => {
  // selectedCity stores a CityInfo (including lat/lng & ridership) which we
  // either look up in the small hard‑coded list above, or fill in with
  // reasonable defaults and optional geocoding when the user picks a new city.
  const [selectedCity, setSelectedCity] = useState<CityInfo>(INDIAN_CITIES[0]);

  // list of all city names + state for the selector; fetched on mount and
  // cached in localStorage so we only pay the price once per machine
  const [cityList, setCityList] = useState<CityBasic[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);

  const [metrics, setMetrics] = useState<RealTimeMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // helper to create a CityInfo object from a name; tries the static array
  // first, otherwise uses defaults and optionally geocodes with OSM
  const buildInfo = useCallback(async (name: string): Promise<CityInfo> => {
    let info = INDIAN_CITIES.find(c => c.name === name);
    if (info) return info;
    // fallback defaults
    info = {
      name,
      lat: 0,
      lng: 0,
      population: 1_000_000,
      metroLines: 0,
      busRoutes: 50,
      dailyRidership: 1_000_000,
    };
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(name)}&country=India&format=json&limit=1`
      );
      const data = await resp.json();
      if (Array.isArray(data) && data[0]) {
        info.lat = parseFloat(data[0].lat);
        info.lng = parseFloat(data[0].lon);
      }
    } catch (e) {
      console.warn("geocoding failed for", name, e);
    }
    return info;
  }, []);

  // exposed helper that callers (eg. CitySelector) can use when they only
  // know the city name.  This ensures metrics and map centres remain correct.
  const selectCityByName = useCallback((name: string) => {
    // set a stub immediately so dropdown closes; update full info async
    setSelectedCity({
      name,
      lat: 0,
      lng: 0,
      population: 1_000_000,
      metroLines: 0,
      busRoutes: 50,
      dailyRidership: 1_000_000,
    });
    buildInfo(name).then(setSelectedCity);
  }, [buildInfo]);

  const fetchMetrics = useCallback(() => {
    setIsLoading(true);
    // Simulate API fetch delay
    setTimeout(() => {
      const m = generateRealtimeMetrics(selectedCity);
      setMetrics(m);
      setLastUpdated(new Date());
      setIsLoading(false);
    }, 600);
  }, [selectedCity]);

  // load the flat city list once; store in localStorage so subsequent visits
  // are instant.  The `indian-cities-json` package is small (~1k entries) but
  // treating it asynchronously keeps the UI responsive and mirrors a real
  // network fetch.
  useEffect(() => {
    const cached = localStorage.getItem("indianCityList");
    if (cached) {
      try {
        setCityList(JSON.parse(cached));
        setCitiesLoading(false);
        return;
      } catch {}
    }
    (async () => {
      try {
        const mod = await import("indian-cities-json");
        const list: CityBasic[] = mod.cities.map((c: any) => ({ name: c.name, state: c.state }));
        setCityList(list);
        localStorage.setItem("indianCityList", JSON.stringify(list));
      } catch (e) {
        console.error("failed to load city list", e);
      } finally {
        setCitiesLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  return (
    <CityContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        selectCityByName,
        cityList,
        citiesLoading,
        metrics,
        isLoading,
        lastUpdated,
      }}
    >
      {children}
    </CityContext.Provider>
  );
};

export const useCity = () => {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error("useCity must be used within CityProvider");
  return ctx;
};
