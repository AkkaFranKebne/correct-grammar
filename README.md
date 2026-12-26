# cg. (Correct Grammar)

Paste a text, get it back corrected, with each change and a short reason. Access is by invitation: you request it, an admin approves.

The app is being rewritten phase by phase, for learning purposes. The plan and every decision behind it live in the [design doc](https://claude.ai/artifact/UZBdM4nVYXWpRc6b8REMdg); the rules for working in the repo (people and AI agents) are in [AGENTS.md](AGENTS.md).

## What's where

| Path | What |
|---|---|
| `web/` | The Next.js app: `src/`, `prisma/`, its own `package.json` |
| `.github/` | CI, the PR template and check, the Neon cleanup workflow, Dependabot |
| `.claude/` | Claude Code agents, skills, commands and hooks |
| `scripts/` | Repo tooling, such as the PR description check |

## Run it locally

You need Node (version in `.nvmrc`) and the env files `web/.env` and `web/.env.local`, which aren't in git: ask the owner.

```bash
nvm use
cd web
npm ci
npm run dev        # http://localhost:3000
```

Before pushing: `npm run lint` and `npm run typecheck` (CI runs both). All commands are in [AGENTS.md](AGENTS.md#commands).

## Databases

Postgres on Neon, one branch per environment:

| Who | Neon branch |
|---|---|
| Production (Vercel) | `main` |
| Each PR preview (Vercel) | its own `preview/<git-branch>`, copied from `dev`, deleted when the PR closes |
| Your machine | `dev` |

Schema changes are Prisma migrations in `web/prisma/migrations/`. Every build runs `prisma migrate deploy`, so a migration reaches a PR's own preview database first, and production only when the PR merges. Never point a local env file at `main`.

## Deploys

Vercel builds `web/`:
- every push to a PR branch gets a preview deploy;
- every merge to `main` deploys to production.

There are no manual production deploys.
