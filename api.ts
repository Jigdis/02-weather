import type { City } from "./types.ts";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
  }>;
}

interface ForecastResponse {
  current?: {
    temperature_2m: number;
  };
}

export async function geocodeCity(name: string): Promise<City | null> {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as GeocodingResponse;
  const first = data.results?.[0];
  if (!first) return null;
  return {
    id: first.id,
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
    country: first.country,
  };
}

export async function fetchTemperature(
  lat: number,
  lon: number,
  unit: "C" | "F",
): Promise<number | null> {
  const temperatureUnit = unit === "C" ? "celsius" : "fahrenheit";
  const url = `${FORECAST_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m&temperature_unit=${temperatureUnit}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as ForecastResponse;
  return data.current?.temperature_2m ?? null;
}