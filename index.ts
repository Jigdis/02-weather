import type { AppState } from "./types.ts";
import { loadState } from "./storage.ts";
import { runMenu } from "./menu.ts";

const state = await loadState<AppState>();
await runMenu(state);