# AGENTS.md

Weather CLI built with Bun + TypeScript.Entrypoint is `index.ts` (run with `bun run index.ts`; build a standalone binary with `bun build`).

## Stack
- Runtime/bundler: Bun (`package.json` has no scripts — invoke `bun` directly)
- Language: TypeScript, strict mode (`tsconfig.json`), `verbatimModuleSyntax` + `allowImportingTsExtensions` enabled (use `.ts` extensions in imports)
- Weather data: Open-Meteo APIs (no API key, no auth)
  - Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
  - Forecast: `https://api.open-meteo.com/v1/forecast`

## Project state
`index.ts` is currently a placeholder (`console.log`). The app described in `README.md` (interactive menu, default city, multi-city list, °C/°F settings) is not yet implemented. The UI text is Spanish.

## Conventions
- README is in Spanish; match that language for user-facing strings and docs.
- No test framework, lint, or formatter is configured. Don't assume one exists.
- `package.json` declares no dependencies beyond `@types/bun`; prefer Bun's built-in APIs and stdlib over adding packages.