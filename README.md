# Chair Flight

Chair Flight is a community-driven aviation question bank built by students for
students.

Chair Flight is built with TanStack Start, React, Tailwind, Drizzle
and Supabase, and deployed to Vercel.

See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, reporting issues and
contributing code or questions.

## Development commands

| Command                             | Purpose                                                   |
| ----------------------------------- | --------------------------------------------------------- |
| `pnpm dev`                          | Start the app at [localhost:3100](http://localhost:3100). |
| `pnpm format`                       | Apply Biome fixes.                                        |
| `pnpm lint` and `pnpm check`        | Check formatting, lint rules and TypeScript.              |
| `pnpm build` and `pnpm run preview` | Build and preview the app using `.env`.                   |

`pnpm dev` and `pnpm supabase:migrate` use `.env.local` by default.
Adding `--prod` targets the remote database configured in `.env`.
