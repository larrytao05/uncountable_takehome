# Experiment explorer

Run `npm install` and `npm run dev` to start the Vite development server.
Use `npm run typecheck`, `npm test`, `npm run lint`, and `npm run build` to verify the project.

For browser verification, run `npx playwright install chromium` once, then `npm run verify`.
See the [verification skill](.agents/skills/verify/SKILL.md) for the feature map and evidence.

Add view components under `src/pages` and register them in `src/pages/index.ts`.
The routes and shared navigation both use this list. Production hosting should serve
`index.html` for application routes.
