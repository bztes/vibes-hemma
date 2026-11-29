# Contributing

## How it fits together

```
browser ──▶ pages + remote functions (src/lib/remote) ──▶ src/lib/server/integrations ──▶ Immich, Subsonic,
   │                                                              │                       ESP Matter hub,
   └──▶ /media/[integration]/… (songs, covers, photos) ───────────┘                       weather API
                                                                  │
                                         SQLite (dash.db): users, settings, integrations (config + state)
```

Everything runs in one SvelteKit (adapter-node) process. The browser never talks to the services directly: remote functions and the `/media` proxy add the credentials on the server. Each integration keeps its data in the `state` JSON of its row in `integration`, not in tables of its own, so the schema stays the same whatever integration types there are.

## Development

Requires Node.js 24+ and pnpm (via corepack).

```sh
corepack enable
pnpm install
cp .env.example .env
pnpm dev
```

The dev server runs on `http://localhost:5173`. The database (`dash.db`) goes into `./data`, change it with `DATA_DIR`.

## Checks

```sh
pnpm check   # svelte-check / typescript
pnpm lint    # prettier + eslint
pnpm format  # fix formatting
pnpm test    # unit tests (server + browser via playwright)
```

## Database

The schema lives in [src/lib/server/db/schema.ts](src/lib/server/db/schema.ts). After changing it, generate a migration:

```sh
pnpm db:generate
```

Migrations in [drizzle/](drizzle/) are applied automatically on server start.

## Commits and releases

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).
- User-facing changes get a changeset: `pnpm changeset`, with a short one-line description.
- On push to `main` the release workflow opens a `chore: release` PR. Merging it bumps the version, updates [CHANGELOG.md](CHANGELOG.md), tags `vX.Y.Z` and publishes the docker image to `ghcr.io/bztes/vibes-hemma` for amd64 and arm64.
- The CI workflow runs check, lint, the server tests and a test build of the image on every push and pull request.

## Code map

- [src/hooks.server.ts](src/hooks.server.ts): login stages, public routes and remote functions, PIN for the settings
- [src/lib/server/login.ts](src/lib/server/login.ts), [src/lib/server/auth.ts](src/lib/server/auth.ts), [src/lib/server/totp.ts](src/lib/server/totp.ts): sessions, PIN, two-factor login
- [src/lib/server/integrations/](src/lib/server/integrations/): API clients of the integrations, `state.ts` for their stored data
- [src/lib/integrations/](src/lib/integrations/): one folder per integration type: its full view and the `Quick` controls for the home screen
- [src/lib/remote/](src/lib/remote/): remote functions (`query` / `form` / `command`) used by the pages
- [src/routes/media/](src/routes/media/): proxy for media of the integrations (range requests, credentials stay on the server)
- [src/lib/components/dash/](src/lib/components/dash/): home screen grid, dock, PIN screen
- [src/lib/components/ui/](src/lib/components/ui/): UI components, styles with tailwind-variants
