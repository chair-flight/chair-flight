# Code guidelines

Rules for work under `src/`. Paths below are relative to the repository root.

## Code structure

| Path                  | Purpose and boundaries                                                           |
| --------------------- | -------------------------------------------------------------------------------- |
| `content/`            | Question banks and blog posts. Read-only at runtime.                             |
| `src/database/`       | Drizzle schema and migrations. No dependencies.                                  |
| `src/libs/base/`      | Generic framework and JS utilities. No imports.                                  |
| `src/libs/core/`      | Business logic. Imports base and external packages only.                         |
| `src/libs/data/`      | DB reads/writes, one per file. Folder = what you look up by.                     |
| `src/libs/providers/` | Connections to external services only. No data functions.                        |
| `src/libs/ui/`        | React UI. May use base. Keep types independent of core and DB types.             |
| `src/libs/ui/hooks/`  | UI hooks.                                                                        |
| `src/libs/ui/utils/`  | UI utilities.                                                                    |
| `src/routes/`         | Fetch via data and providers, transform in core, render with UI.                 |
| `src/routes/-server/` | Tanstack specific server side code                                               |
| `src/routes/-ui/`     | Tanstack specific ui code (components, hooks)                                    |
| `src/tools/`          | Scripts outside runtime. May use providers, core and base. Keep tool logic here. |
| `src/slop/`           | Self-contained AI scripts with no dependencies.                                  |

## Coding Guidelines

- Use separate `import type` statements for types.
- Use arrow functions. Classes are reserved for providers.
- Add comments or docs only when asked.
- Omit control-flow braces when the statement fits in 80 chars (`if (!id) return null;`).
- Use braces for multiline bodies and explicit returns in multiline arrows.
- An arrow function that doesn't fit on one line uses `{}` and `return`, with each condition named in a `const`.
- For short functional handlers it's ok to use one letter var names (`questions.map((q) => q.id)`)
- Avoid nested or parenthesised `await` chains. Name intermediates and parse separately from reads.
- Keep inputs immutable. Build values with `map`, `filter`, `reduce` or `Array.from`. Prefer `toSorted` and don't use `let` unless authorized.
- Wrap non-trivial Tailwind classes in `cn` and split at 80 chars. Use design-system sizes such as `size-8.5`.
- Import `{ z }` from `zod/mini` and type schemas with `satisfies z.ZodMiniType<T>`.
- Do not mix type imports with code imports in the same line.
- Use kebab-case filenames and one main export named after the file. Keep helpers private. Constants and props types may also be exported. Exceptions include definition-only files, and repetitive utilities.
- Order definitions as imports, types, constants, helpers, subcomponents, then main export. Define before use.
- Avoid hasty abstractions, keep the code linear.
- Prefer declarative code, do not create intermediate functions (one funciton per file is the default), do not spread code across files.
- Do not create abstractions unless told to do so.
- Do not create React components in ui/libs unless explecitely told to do so.
- When creating React components in ui/libs add a story unless explicitely told not to do so.
- When updating a React Component in ui/libs update its story unless explicitely told not to do so.
- Component stories have one `snippet` showing the whole API with every parameter, without comments. Keep it current with the component.
- Project uses React Compiler. Do not use `useMemo` or `useCallback` unless told to do so.
- Use separate `useState` calls for distinct values, even when updated together. Objects represent domain entities only; repeated items use arrays or indexes.
- Use `FC` with inline props. Keep caller types private and inline single-use types. Put one object type member per line.
- Boolean React props use names like `open` and `disabled`. Plain values and hook returns keep `is`, as in `isOpen`.
- Order component bodies as state, plain JS and callbacks, effect hooks (including effect-only custom hooks), then return.
- Use unique imperative function names (`calculateTimeAvailable`), declarative component names (`TimeAvailable`) and page names ending in `Page`.
- Avoid adjacent capitals (`atplAirplane`). DB table names may keep `atpl_a_`.
- Name formatters `format[Input]As[Output]` in `libs/base/format-values.ts`. Use `DD/MM/YY` for ShortDate and “2 February 1929” for LongDate.
- Use descriptive variables except in one-line collection callbacks.
- Do not create analytics events unless instructed to do so. If instructed to so, update `/analytics`.
- Keep scratch work in untracked `.workdir/`.
- Put repo AI scripts in `src/slop/<descriptive-name>`, one file per task (no imports, no abstractions). Extract into libs only when asked.
- `/routes`: Use `createLink` at page level. Use `Link` for text links.
- `/routes`: Name page components after their route file with a `Page` suffix (`ContentPage`). Append `Data` to the page’s server function (`getContentPageData`).
- `/routes`: Root `head` holds the metadata defaults. Each page's `head` returns only `meta` it overrides (title, description, ...); TanStack dedupes by `name`/`property`.
- `/routes`: Keep server-only and design-system-only imports out of route files. Check the entry chunk with `vite build --sourcemap`.
- `/routes`: Do not create ad-hoc react contexts to pass information across pages. Each page should be independent. If not, useLoaderData({ from: "parent Route" }).
- `/routes`: Do not abstract code into hooks or lib code unless explicitely told to do so.
- Delete unused code.

## UI

- Default mobile gutters and content spacing to 8 px (`p-2`, `gap-2`).
- Text links should not be underlined. underline on hover.
- Keep dialogs the same size across content and loading states. Scroll inside a fixed-height body.
- Extend `libs/ui/utils/convert-latex-as-mathml.ts` for missing LaTeX commands.
