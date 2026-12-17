# Contributing to Chair Flight

Found a mistake in a question? Open an issue with the question ID, variant number, what you think needs changing and a source we can check. For a bug, include the page, steps to reproduce it and what you expected to happen.

## Run locally

Use Node.js 26, pnpm 12, Docker and the Supabase CLI. Start Docker, then run these commands from the repository root.

```sh
pnpm install
pnpm supabase:start
pnpm supabase:migrate
pnpm dev
```

Open [Chair Flight](http://localhost:3100). The development server and migrations use `.env.local` by default.

## Make a change

- **Code** — Follow the surrounding TypeScript and React patterns. Add or update a [design system](http://localhost:3100/design-system) story when changing a shared component.
- **Questions** — Edit the YAML in `content/question-bank-<bank>/questions/`. Use British English, keep existing IDs stable and check the answer against a reliable source. Open [question review](http://localhost:3100/admin/question-review?questions=QICSQ) with your IDs separated by commas. Try each variant and check the explanation and diagrams.

## Open a pull request

Run `pnpm lint` and `pnpm check`. Keep the change focused, explain why it helps and say how you tested it. Include a screenshot for visual changes or a document and section reference for answer corrections. Keep restricted manuals and credentials out of the repository.
