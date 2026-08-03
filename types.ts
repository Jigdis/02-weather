export interface City {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface AppState {
  defaultCityId: number | null;
  cities: City[];
  unit: "C" | "F";
}

export const DEFAULT_STATE: AppState = {
  defaultCityId: null,
  cities: [],
  unit: "C",
};