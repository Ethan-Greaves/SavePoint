# SavePoint client

The React 19 + Vite single-page app for SavePoint. See the [root README](../README.md) for what the project is.

Run from the repo root:

```sh
npm run dev:client          # Vite dev server with HMR
npm run build -w client     # type-check, then build to client/dist
npm run preview -w client   # serve the built client
```

TypeScript and ESLint are configured once at the repo root (`tsconfig.json`, `eslint.config.js`), not per workspace.
