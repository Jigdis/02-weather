import type { AppState, City } from "./types.ts";
import { geocodeCity, fetchTemperature } from "./api.ts";
import { saveState } from "./storage.ts";

const BAR = "════════════════════════════════════════";

function printHeader(state: AppState): void {
  console.log(`\n${BAR}`);
  console.log("         WEATHER CLI");
  console.log(BAR);
  console.log("  1. Clima de ciudad default");
  console.log(`  2. Clima de todas las ciudades (${state.cities.length})`);
  console.log("  3. Buscar y agregar ciudad");
  console.log("  4. Eliminar ciudad");
  console.log("  5. Establecer ciudad default");
  console.log(`  8. Ajustes (°${state.unit})`);
  console.log("  9. Salir");
  console.log(BAR);
}

function ask(question: string): string {
  return prompt(question) ?? "";
}

function listCities(cities: City[]): void {
  if (cities.length === 0) {
    console.log("  (no hay ciudades registradas)");
    return;
  }
  cities.forEach((c, i) => {
    console.log(`  ${i + 1}. ${c.name}${c.country ? " (" + c.country + ")" : ""}`);
  });
}

async function weatherDefault(state: AppState): Promise<void> {
  if (state.defaultCityId === null) {
    console.log("No hay ciudad default establecida.");
    return;
  }
  const city = state.cities.find((c) => c.id === state.defaultCityId);
  if (!city) {
    console.log("Ciudad default no encontrada.");
    return;
  }
  const temp = await fetchTemperature(city.latitude, city.longitude, state.unit);
  if (temp === null) {
    console.log("No se pudo obtener el clima.");
    return;
  }
  console.log(`${city.name}: ${temp}°${state.unit}`);
}

async function weatherAll(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log("No hay ciudades registradas.");
    return;
  }
  const temps = await Promise.all(
    state.cities.map(async (c) => ({
      city: c,
      temp: await fetchTemperature(c.latitude, c.longitude, state.unit),
    })),
  );
  for (const { city, temp } of temps) {
    if (temp === null) {
      console.log(`${city.name}: no disponible`);
    } else {
      console.log(`${city.name}: ${temp}°${state.unit}`);
    }
  }
}

async function addCity(state: AppState): Promise<void> {
  const name = ask("Nombre de la ciudad: ").trim();
  if (!name) return;
  const city = await geocodeCity(name);
  if (!city) {
    console.log(`No se encontró la ciudad "${name}".`);
    return;
  }
  if (state.cities.some((c) => c.id === city.id)) {
    console.log(`"${city.name}" ya está registrada.`);
    return;
  }
  state.cities.push(city);
  await saveState(state);
  console.log(`Agregada: ${city.name}${city.country ? " (" + city.country + ")" : ""}`);
}

async function removeCity(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log("No hay ciudades registradas.");
    return;
  }
  listCities(state.cities);
  const input = ask("Número de la ciudad a eliminar: ").trim();
  const idx = Number(input) - 1;
  if (Number.isNaN(idx) || idx < 0 || idx >= state.cities.length) {
    console.log("Selección inválida.");
    return;
  }
  const removed = state.cities.splice(idx, 1)[0];
  if (removed && state.defaultCityId === removed.id) {
    state.defaultCityId = null;
  }
  await saveState(state);
  console.log(`Eliminada: ${removed?.name ?? ""}`);
}

async function setDefault(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log("No hay ciudades registradas.");
    return;
  }
  listCities(state.cities);
  const input = ask("Número de la ciudad default: ").trim();
  const idx = Number(input) - 1;
  if (Number.isNaN(idx) || idx < 0 || idx >= state.cities.length) {
    console.log("Selección inválida.");
    return;
  }
  const city = state.cities[idx];
  if (!city) {
    console.log("Selección inválida.");
    return;
  }
  state.defaultCityId = city.id;
  await saveState(state);
  console.log(`Ciudad default: ${city.name}`);
}

async function settings(state: AppState): Promise<void> {
  state.unit = state.unit === "C" ? "F" : "C";
  await saveState(state);
  console.log(`Unidad cambiada a °${state.unit}`);
}

export async function runMenu(state: AppState): Promise<void> {
  while (true) {
    printHeader(state);
    const opt = ask("Selecciona una opción: ").trim();
    switch (opt) {
      case "1":
        await weatherDefault(state);
        break;
      case "2":
        await weatherAll(state);
        break;
      case "3":
        await addCity(state);
        break;
      case "4":
        await removeCity(state);
        break;
      case "5":
        await setDefault(state);
        break;
      case "8":
        await settings(state);
        break;
      case "9":
        console.log("¡Hasta luego!");
        process.exit(0);
      default:
        console.log("Opción no válida.");
    }
  }
}