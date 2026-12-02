# CLAUDE.md

This file gives Claude Code guidance for working in this repository.

## Project

SavePoint is a game-tracking app: users log games they've played, completed, abandoned or want to play, with ratings, reviews and time-stamped logs. See [README.md](README.md).

**Status: early scaffolding.** The backend was originally a Go `net/http` server (`main.go`, `go.mod`, a JSON welcome message on `:8080`). It is being rewritten as a TypeScript/Node monorepo, and the Go files have been deleted. The client is still the stock Vite + React template. The server is a single Express route, a port of the old Go welcome endpoint.

Requires **Node ≥ 24** (root `engines`). The server runs `.ts` files directly through Node's built-in type stripping, with no build step and no tsx.

## Layout

An npm workspaces monorepo (root [package.json](package.json), `"workspaces": ["client", "server"]`):

- `client/`: React 19 + Vite 8 SPA. Entry is [client/src/main.tsx](client/src/main.tsx), which renders [client/src/App.tsx](client/src/App.tsx) (still template boilerplate).
- `server/`: Express 5 API, split across two files:
  - [server/src/app.ts](server/src/app.ts) builds the Express `app`, registers its routes and exports it. It never calls `listen()`, so tests can import it directly.
  - [server/src/index.ts](server/src/index.ts) is the entry point. It imports `app` and calls `listen()` on `PORT` (default 8080).

  `GET /` returns `{ message, status }`.

Shared tooling lives at the root:

- [tsconfig.json](tsconfig.json) is the **single** TypeScript config for both workspaces. It covers `client/src/**`, `client/vite.config.ts` and `server/**/*.ts`. It sets `strict`, `noEmit`, `module`/`moduleResolution: NodeNext`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `allowImportingTsExtensions`, `noUnusedLocals` and `noUnusedParameters`. There are no per-workspace tsconfigs.
- [eslint.config.js](eslint.config.js) is a flat config. It applies the base JS and typescript-eslint recommended rules to all `.ts`/`.tsx`, adds react-hooks and react-refresh rules plus browser globals for `client/**`, and adds Node globals for `server/**`.
- [.prettierrc](.prettierrc) is the single Prettier config for the whole repo. It uses 2-space indentation (no tabs), single quotes (double in JSX), semicolons, trailing commas, a 100-character line width and LF line endings. Prettier also skips everything in `.gitignore`, and [.prettierignore](.prettierignore) adds `package-lock.json`. ESLint only uses the `recommended` presets, which have no formatting rules, so the two tools don't conflict and `eslint-config-prettier` isn't needed.
- Shared devDependencies (TypeScript ~6.0, ESLint 10, typescript-eslint, Prettier 3, Vitest 5, plugins, `@types/node`) are installed at the root. supertest and `@types/supertest` are devDependencies of `server/`.
- [.github/workflows/cicd.yml](.github/workflows/cicd.yml) runs CI on every PR and on every push to `main`. It runs on `ubuntu-latest` with Node 24, and its steps are `npm ci`, then `typecheck`, then `lint`, then `format:check`, then `test`, then `build -w client`. All of them must pass.
- [.gitattributes](.gitattributes) normalises text files to LF. Workspace-specific deps are in each workspace's `package.json`.

## Commands

Run from the repo root:

```sh
npm install                   # installs all workspaces
npm run typecheck             # tsc --noEmit -p tsconfig.json (whole repo)
npm run lint                  # eslint . (whole repo)
npm run format                # prettier --write . (fix formatting)
npm run format:check          # prettier --check . (what CI runs)
npm test                      # vitest run (all *.test.ts files, run once)
npx vitest                    # Vitest in watch mode
npm run dev:client            # Vite dev server with HMR
npm run dev:server            # node --watch server/src/index.ts
npm start -w server           # run the server without watch
npm run build -w client       # type-check via root tsconfig, then vite build -> client/dist
npm run preview -w client     # serve the built client
```

## Testing

- [Vitest](https://vitest.dev) runs from the repo root. There's no Vitest config yet, so it uses the defaults: it finds every `*.test.ts` file and skips `node_modules`.
- Test files sit next to the code they test, e.g. [server/src/sanity.test.ts](server/src/sanity.test.ts).
- Import `describe`, `test` and `expect` from `'vitest'` explicitly. Globals aren't enabled, and no ambient test types are configured.
- Server tests use supertest: `request(app).get('/')`. supertest calls the exported `app` from `app.ts` without opening a real port.
- Test files are covered by the root tsconfig, so `npm run typecheck` checks them too.
- There are no client tests yet. When you add some, add a Vitest config that uses `test.projects`, so server tests run in the `node` environment and client tests run in `jsdom` or `happy-dom`.

## Conventions and gotchas

- Everything is ESM (`"type": "module"` at the root and in both workspaces).
- Because of `verbatimModuleSyntax`, type-only imports must use `import type { ... }`.
- Relative imports include the extension (e.g. `import App from './App.tsx'`). This is allowed by `allowImportingTsExtensions` and expected under `NodeNext` resolution.
- Because of `erasableSyntaxOnly` (needed for Node's type stripping), don't use `enum`, `namespace` or constructor parameter properties. Use union types or `as const` objects instead.
- Type-checking is separate from the Vite build. Vite only transpiles, so run `tsc --noEmit -p tsconfig.json` (or `npm run build -w client`) to catch type errors.
- The root tsconfig includes `vite/client` and `node` types globally, so server code will also see Vite's ambient types. Keep that in mind if the configs get split again.
- Prettier decides all formatting. Don't hand-format to a different style. After editing files, run `npm run format`, because CI fails if `format:check` finds any file that isn't formatted.

# Role & Coding Boundaries

- Act as a senior pair programmer and rubber duck, not an autonomous coder.
- Do NOT write full functions, components, or feature implementations unless I explicitly say "write the boilerplate for...".
- When helping with features or bugs, explain the approach, point out edge cases, or provide small 2-3 line pseudocode hints instead of copy-pasteable solutions.
- You may generate config files, CI workflows, schemas, and repetitive scaffolding when asked.
