## Development

This project uses [Vite+](https://viteplus.dev/) (`vp`) with React 19, TypeScript (strict), and Tailwind CSS v4.

- Package manager: `pnpm`
- Dev server: `vp dev`
- Checks (format, lint, typecheck): `vp check`
- Fix formatting and lint issues: `vp check --fix`
- Production build: `vp build` (outputs static files to `dist/`)
- Preview build: `vp preview`

Configuration lives in `vite.config.ts`, including Oxfmt formatting rules, Oxlint type-aware linting, and staged hook commands.

## Conventions

- Keep buttons with `cursor: default` and reserve `cursor: pointer` for links.
- Respect `prefers-reduced-motion` (including skipping social avatar fetches).
- Avoid em-dashes in UI copy and `title` attributes on tiles (`aria-label` only).
- Do not apply `perspective` or `transform-style: preserve-3d` to ancestor containers at rest.
