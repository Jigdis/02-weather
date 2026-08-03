import { DEFAULT_STATE } from "./types.ts";

const FILE = "weather-data.json";

export async function loadState<T>(): Promise<T> {
  const file = Bun.file(FILE);
  if (!(await file.exists())) return { ...DEFAULT_STATE } as T;
  try {
    const text = await file.text();
    return JSON.parse(text) as T;
  } catch {
    return { ...DEFAULT_STATE } as T;
  }
}

export async function saveState<T>(state: T): Promise<void> {
  await Bun.write(FILE, JSON.stringify(state, null, 2));
}