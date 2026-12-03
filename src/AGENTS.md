# Contributing code

For content authoring and validation, see [content/AGENTS.md](../content/AGENTS.md).

## Code Structure

| Path                  | Purpose and boundaries                                                           |
| --------------------- | -------------------------------------------------------------------------------- |
| `content/`            | Question banks and blog posts. Read-only at runtime.                             |
| `src/database/`       | Drizzle schema and migrations. No dependencies.                                  |
| `src/libs/base/`      | Generic framework and JS utilities. No imports.                                  |
| `src/libs/core/`      | Business logic. Imports base and external packages only.                         |
| `src/libs/providers/` | External integrations only.                                                      |
| `src/libs/ui/`        | React UI. May use base. Keep types independent of core and DB types.             |
| `src/libs/ui/hooks/`  | UI hooks.                                                                        |
| `src/libs/ui/utils/`  | UI utilities.                                                                    |
| `src/routes/`         | Fetch via providers, transform in core, render with UI.                          |
| `src/routes/-hooks/`  | Route-specific business hooks. May call providers and shape UI data.             |
| `src/tools/`          | Scripts outside runtime. May use providers, core and base. Keep tool logic here. |
| `src/slop/`           | Self-contained AI scripts with no dependencies.                                  |

## Style

- Use separate `import type` statements for types.
- Use arrow functions. Classes are reserved for providers.
- Add comments or docs only when asked.
- Omit control-flow braces when the statement fits in 80 chars (`if (!id) return null;`). Use braces for multiline bodies and explicit returns in multiline arrows.
- Avoid nested or parenthesised `await` chains. Name intermediates and parse separately from reads.
- Keep inputs immutable. Build values with `map`, `filter`, `reduce` or `Array.from`. Prefer `toSorted` and don't use `let` unless authorized.
- Wrap non-trivial Tailwind classes in `cn` and split at 80 chars. Use design-system sizes such as `size-8.5`.
- Import `{ z }` from `zod/mini` and type schemas with `satisfies z.ZodMiniType<T>`.
- Do not mix type imports with code imports in the same line.

## Files

- Use kebab-case filenames and one main export named after the file. Keep helpers private. Constants and props types may also be exported. Exceptions include definition-only files, and repetitive utilities.
- Order definitions as imports, types, constants, helpers, subcomponents, then main export. Define before use.
- Avoid hasty abstractions. Prefer declarative code, do not create intermediate functions (one funciton per file is the default), do not spread code across files.
- Delete unused code.

## React components

- `vite.config.ts` runs the React Compiler.
- Use separate `useState` calls for distinct values, even when updated together. Objects represent domain entities only; repeated items use arrays or indexes.
- The React Compiler memoizes components and hooks, so don't add `useMemo`, `useCallback` or `memo`. Code the compiler skips (the virtualized learning objectives table) memoizes by hand. `@babel/core` stays on 7: with 8 the compiler skips any function with a defaulted prop.
- The compiler can't handle `finally` or ref writes during render; use `useEffectEvent` for listeners that need the latest values.
- Use `FC` with inline props. Keep caller types private and inline single-use types. Put one object type member per line.
- Boolean React props use names like `open` and `disabled`. Plain values and hook returns keep `is`, as in `isOpen`.
- Order component bodies as state, plain JS and callbacks, effect hooks (including effect-only custom hooks), then return.
- Extract only non-trivial logic or logic reused across files.

## Names

- Use unique imperative function names (`calculateTimeAvailable`), declarative component names (`TimeAvailable`) and page names ending in `Page`.
- Avoid adjacent capitals (`atplAirplane`). DB table names may keep `atpl_a_`.
- Name formatters `format[Input]As[Output]` in `libs/base/format-values.ts`. Use `DD/MM/YY` for ShortDate and “2 February 1929” for LongDate.
- Use descriptive variables except in one-line collection callbacks.

## UI

- Default mobile gutters and content spacing to 8 px (`p-2`, `gap-2`).
- Prefer domain props like `type="wallet"` over column lists or flags.
- Text links should not be underlined. underline on hover.
- Add a design-system story for each new UI component unless told otherwise.
- Keep dialogs the same size across content and loading states. Scroll inside a fixed-height body.
- Use `createLink` at page level. Use `Link` for text links.
- Markdown body uses 400 weight at 80% ink and 13 px (14 px for questions). Headings use 700. Bold uses 800 at full ink (70% from muted to ink in quotes) and stays distinct in dark mode.
- Extend `libs/ui/utils/convert-latex-as-mathml.ts` for missing LaTeX commands. For `$$` blocks with `&` or `\\\\`, use an HTML grid of `<math>` cells with the left column right-aligned, the right column left-aligned and shared baselines. Chrome ignores alignment on `mtd`.

## TanStack routes

- Name page components after their route file with a `Page` suffix (`ContentPage`). Append `Data` to the page’s server function (`ContentPageData`). Export it if nested pages reuse it.
- Order `createFileRoute` options as `component`, one-line data options such as `validateSearch`, one-line functions, `loader`, then `head`.
- Set complete page metadata with `buildPageHead`.
- Question bank pages are grouped in `routes/(public-question-banks)/`: `(common)` holds the bank list and the shared `$questionBank` pages, and `(custom-<bank>)` holds the pages built for one bank. Group names are part of the `createFileRoute` id.
- Each bank has its own static home route (`question-banks.<bank>.index.tsx`). These sit beside the `$questionBank` layout, not under it, so each renders its own `Public` shell and header and returns its own `omniSearch`. All bank homes are one-screen hubs. ATPL and PPL link to subjects, tests and learning objectives. ATPL subjects are in `question-banks.atpl_a.content.index.tsx` (a map like the type ratings' around `GraphicAtplFlightScene`, where each subject lights up its own part of the scene; `?subject=` lists its chapters); PPL's are not built yet, so `$questionBank/content` redirects to the home. a320 and b737 link to tests and to their chapter maps in `question-banks.<bank>.content.index.tsx`, beside the layout too. `(public)/question-banks.index.tsx` lists the banks. Link to a home as `/question-banks/${questionBank}`; the `$questionBank` template makes the router warn.
- Every page except the site home has one fixed background, one of `PageBackground1` to `PageBackground5`: 2 ATPL, 3 PPL, 4 A320, 5 737 (`outlines/question-bank-backgrounds.ts`), 1 everything else. `Public` takes it as its `background` prop. No gradient tints, and no backgrounds painted on scrolling content.
- Question bank page headers use the default `maxContentSize` (6xl), and page content is capped at `max-w-6xl` or narrower (question viewers and the wide chapter maps excepted).
- Configure the public header from loader data: `publicHeader` (`PublicHeaderOptions`) is shallow-merged down the matches, children overriding parents. `breadcrumbs` (`Breadcrumb[]`) stack in match order. Layout pages read both with `useMergedMatchData` and `useMergedBreadcrumbs` and pass them to `PublicHeader`.
- Keep server-only and design-system-only imports out of route files. Check the entry chunk with `vite build --sourcemap`.
- Every route using `staticFunctionMiddleware` must be visited during prerendering for every supported parameter combination. Keep `vite.config.ts` pages in sync so production navigation can fetch the generated static server-function cache.
- Do not create ad-hoc react contexts to pass information across pages. Each page should be independent. If not, useLoaderData({ from: "parent Route" }).
- Do not abstract code into hooks or lib code unless explicitely told to do so.

## Scripts

- Keep scratch work in untracked `.workdir/`.
- Put repo AI scripts in `src/slop/<descriptive-name>`, one file per task (no imports, no abstractions). Extract into libs only when asked.

## Content pipeline

- Edit YAML in `content/question-bank-<bank>/`. For format changes, update `libs/schemas/content/question-bank-raw-*.ts` first, then the YAML and compiler.
- `tools/compile-question-banks.ts` validates YAML and references, selects the latest learning-objective version and writes `QuestionBankFile` to the ignored `generated/question-banks/<bank>/index.json`. Regenerate it from YAML.
- `tools/vite-content-assets.ts` compiles at dev startup, on bank YAML changes and during builds. It serves annexes at `/content/annexes/<bank>/` in dev and copies them to `public/content/annexes/` for builds.
- `QuestionBanks.get(name)` in `libs/providers/question-bank-db.ts` loads the JSON and caches the in-memory `QuestionBankIndex`. `libs/core/question-bank/get-question-bank-index-from-raw.ts` builds maps, checks annex references and generates variant previews. In-memory search lives in `libs/core/search/search-questions.ts`.
- Schemas live in `libs/schemas/`. `content/` holds what is authored or compiled from `content/` (question bank files, blog posts); `app/` holds data the app derives and never writes to content (tests, question annexes, generated multiple-choice questions, the question bank index, the search index). Put a new schema in the folder matching where its data originates.

## OmniSearch

- `providers/content-search-index.ts` caches the shared index; `core/search/create-content-index.ts` and `search-content-index.ts` build and search it independently of routes and UI. Besides content, the index holds each bank’s hub pages (Subjects or Chapters, Tests, Create test, Learning objectives, mirroring the bank home buttons); they match by word prefix on title and bank, not body text, and rank above content. Chapters are entries too (matched on id and title) and rank first. Words of five letters or more also match indexed words one edit away (two from eight letters), so typos and plurals still hit; exact matches rank higher. Add a page to `BANK_PAGES` when a bank home gains one. The index also holds the site pages in `SITE_PAGES` (Question banks, Blog, About us, Terms, Privacy); they match the same way and, like blog posts, only show in unscoped search.
- `OmniSearchDialog` is uncontrolled UI; `routes/-components/omni-search.tsx` owns modal state, shortcuts and navigation. There is no default menu. On desktop the dialog starts as a lone search bar and expands on the first search; it stays expanded when the query is cleared. On mobile it is always full screen. With no query the body reads “Search Chair Flight”. The scope shows as a fixed, non-removable tag (ATPL, PPL, A320, B737) filling the left edge of the search bar. Routes only set the search scope: use the nearest route’s `loaderData.omniSearch` or `staticData.omniSearch` directly, preferring loader data on the same route; never infer scope from route context.
