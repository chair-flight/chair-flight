# Contributing to chair-flight

chair-flight is an aviation question bank app built with TanStack Start.

- [Code](#code)
- [Question bank authoring](#question-bank-authoring)
- [Source library](#source-library)
- [Reviewing questions](#reviewing-questions)
- [Validating question bank changes](#validating-question-bank-changes)
- [Bank-specific guidance](#bank-specific-guidance) ([ATPL(A)](#atpla), [PPL(A)](#ppla), [A320](#a320), [B737](#b737))

## Code

### Code structure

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

### Coding Guidelines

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
- `/routes`: Always Set complete page metadata with `buildPageHead`.
- `/routes`: Keep server-only and design-system-only imports out of route files. Check the entry chunk with `vite build --sourcemap`.
- `/routes`: Do not create ad-hoc react contexts to pass information across pages. Each page should be independent. If not, useLoaderData({ from: "parent Route" }).
- `/routes`: Do not abstract code into hooks or lib code unless explicitely told to do so.
- Delete unused code.

### UI

- Default mobile gutters and content spacing to 8 px (`p-2`, `gap-2`).
- Text links should not be underlined. underline on hover.
- Keep dialogs the same size across content and loading states. Scroll inside a fixed-height body.
- Extend `libs/ui/utils/convert-latex-as-mathml.ts` for missing LaTeX commands.

## Question bank authoring

### General

- British English. Gender-neutral: never "he/she"; use "they" or rewrite.
- Ids: `Q` + 4 random uppercase letters; annexes `A` + 3 letters. Check uniqueness across all banks.

### Vocabulary

| Term     | Meaning                                                                                                         |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| Question | One body of knowledge (a fact, a rule, a calculation method). Has an id, a chapter and learning objectives.     |
| Template | One way of asking that knowledge: a stem, an explanation and its answers. A question has one or more templates. |
| Variant  | What a student sees: a template with one preset (or one subset of options) applied. Shown as `?variant=N`.      |
| Preset   | A set of `variables`, correct answers and wrong answers for a `simple` template. Same stem, different values.   |

The first template of a question is the most comprehensive; order the others by
priority. A student can land on any of them, so every template must be
answerable from the same explanation.

### One question, one body of knowledge

- Group under one question everything that tests the same knowledge, for example a multiple-correct template plus one `simple` template per correct fact.
- Different facts from the same source are separate questions. Link them with `relatedQuestionIds` (two-way).
- Calculations: group stems that share the solution logic. Small changes (different numbers, a different unknown of the same formula) are presets or templates of one question.
- Definitions: group terms only when easily confused (one term's definition is plausible for another).
- "Name X in the image": when a figure has several labelled points, cover every point with a variant.
- Variants of one question never contradict each other. Read every template's correct answer and distractors side by side: a distractor true in another template of the same question must not be wrong here.
- Never keep two templates with the same stem or the same answers.

### Template types

| Type               | Use for                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `simple`           | Everything else. One stem, correct answers and wrong answers, optionally several presets. |
| `definition`       | Term-and-meaning pairs (reversible/irreversible, Air-ground/Air-to-ground).               |
| `one-two`          | Pairs of statements where the student marks which are right and which are wrong.          |
| `multiple-correct` | Pick every correct option from a list; `variants[].show` lists which options appear.      |
| `true-or-false`    | Independent statements answered true or false.                                            |

- `simple` accepts several correct answers and more than three wrong answers. Near-identical stems become one `simple` template with the union of correct answers and the non-overlapping wrong answers.
- `definition`: `{term}` is substituted into the stem, so put the article in the term when needed (`an irreversible`, `A reversible`). Plausible distractors go in `fakeOptions`. The same pair under different stems are separate templates of one question. `{table}` in the explanation is replaced by the generated term table.
- Annexes in a stem or explanation: `![alt](annex:ID)`, optionally sized `annex:ID:sm` (default), `:md` or `:lg` (full width). In a `definition` template make the annex the term: `term: ANLK` on each option and `![alt](annex:{{term}})` (or `annex:{{term}}:md`) in the stem; `{table}` then shows each image next to its meaning. Never add an `annex` field to an option.
- A question lists every annex it uses, in stems and explanations, in `annexes`, shared by all its templates. An entry is `{ id: mjrt-chart-1, annexId: APIJ, annotations: [...] }`: `id` is a local name used in `![alt](annex:mjrt-chart-1:lg)`, `annexId` the annex in `metadata.yaml`, and `annotations` (default empty) drawn over it. The same annex may have several entries. In a `definition` template `term` is an entry `id`. Every annex in `metadata.yaml` has `id`, `format`, `width` and `height`: the SVG `viewBox` size or the raster pixel size of its file. Annotation coordinates use that space.
- A wrong answer in a `simple` preset may carry a `mistake` (the reasoning that leads to it).

### Stems and answers

- Gaps are six underscores, no numbers: `______`. For several gaps write `______` for each and let the options carry the order: `The ______ is measured from the ______.`
- A question that refers to an annex says so in its first line, then a blank line and the question: `Refer to Figure.` (figure in the question's annexes), `Refer to Annex X.` (numbered annex) or `Refer to CAP XXX.` (document name and table, for a published chart or table).
- Sentence answers end with one dot. Labels, noun phrases, numbers with units and fill-in-the-blank pairs need none.
- A number always has its unit (`520 kt`, `4 000 ft`), and every answer in a question uses the same unit and format.
- No two correct answers with the same phrasing. No "all of the above" or "none of the above".
- Wrong answers are plausible, similar in length and form to the correct one, and wrong for a reason a student could make (swapped label, wrong constant, missed step), never absurd.
- Do not put the answer in the stem or the explanation title.
- Stems taking numbered statements ("1, 2 and 3 are correct") use `multiple-correct` or `one-two`, not a `simple` template with numbered combinations.
- Every question has at least one learning objective, in its own chapter. Never carry one from another chapter; move the question if the chapter is wrong (FRMS is 040.03.06.05.09, not 010).

### Calculation questions

One `simple` template whose stem and explanation use variables, with one preset
per set of values.

- Put values in the stem as `{{name}}` and define them under `variables` in every preset. Never hard-code a value that changes between presets.
- Every number the explanation shows is a variable: inputs, intermediate results (kelvin temperature, speed of sound, height to climb), the final `answer` and the distractors (`d1`, `d2`…). Name them for what they are, not `macro1`.
- Compute each preset and check it: the correct answer equals the calculated result and each distractor matches the mistake the explanation says it comes from.
- At least two presets with clearly different values, so the answer cannot be memorised.
- Distractors come from real mistakes: wrong unit, sign or constant, a skipped step, the wrong formula.

```yaml
- type: simple
  question: |-
    An aircraft is flying at the following conditions:

    - Mach number: {{mach}}
    - OAT: {{oat}} °C

    What is the TAS?
  explanation: |-
    …
  presets:
    - variables:
        mach: 0.915
        oat: -60.5
        kelvin: 212.65
        answer: 520
        d1: 605
      correctAnswers:
        - text: 520 kt
      wrongAnswers:
        - text: 605 kt
```

### Tags

- Every question has `tags` in its YAML (a lowercase kebab-case list). It is optional and defaults to `[]`; manual tags are for now left empty.
- The compiler adds three tags automatically: `has-annex` (an annex shows with the question: the stem refers to it, or it is attached because neither stem nor explanation does; explanation-only annexes do not count), `has-explanation` (at least one template has a non-empty explanation) and `has-variants` (the question has more than one variant). Never write these by hand.
- The app's question search filters by tag with `tags:<name>` (for example `tags:has-annex`). Several `tags:` filters must all match.

### Explanations

Every template needs an `explanation`. A question without one carries
`explanation: ""` (required by the schema); never delete the line.

#### Format

- Always `explanation: |-` (literal), never `>` or `>-` (folded style puts a blank line after every source line). No wrapped tables.
- Markdown reads the same in the YAML and parsed. One paragraph is one line, never hard-wrapped (no 80-column wrapping, no line breaks copied from PDFs). A blank line only between paragraphs. Headings, list items and table rows each on their own line. No trailing spaces, no double blank lines.
- Sentences end with a dot.

#### Content

- Law-based subjects: open with a quote of the applicable law, then explain only if the link to the answer is not obvious.
- Heading `### Source, Article` (e.g. `### ICAO Doc 8168, Volume I, Part II, Section 5, Chapter 7, 7.1.7`), then a `>` blockquote, then a short comment.
- Quote verbatim and mark cuts as `[…]`. Bold the part of a long quote that decides the answer (a value, condition or key term) and only that, not whole sentences: a quote of more than a sentence or two with nothing in bold is incomplete. One `>` line per quoted paragraph; a line holding only `>` between paragraphs, never a blank line (it ends the blockquote).
- Quote only when the exact wording is what is tested and the text really says the answer; otherwise explain in prose. No quote for plain facts. Never present a quote as saying more than it does (the Basic Regulation never says "hard law" or "soft law"; those are EASA's terms).
- Where no law covers it (IATA, trade bodies), say so; do not force a quote.
- For confusable terms (Air-ground vs Air-to-ground), quote both definitions and add one aligned table stating the difference, key word in bold.
- Grouped questions: summarise all facts. Templates of one question share most of the explanation and differ only by highlights, clarifications, or adapted formulas and values.
- Never write doubt ("unverified", "not in the sources", "probably"). If no source in `.external` or the learning objective backs a fact, leave the question unexplained and record it in the bank's local working notes.
- Memory aids and informal explanations only when a human asks.

#### Maths

- Inline subscripts after a letter or digit use `_…_`: `V_S1g_` renders S1g as a subscript. No spaces inside the subscript. Standalone `_italic_` still means emphasis; escape underscores for literal text.
- `$$ … $$` blocks: LaTeX, no macros, no MathML. If the converter lacks a command, extend `libs/ui/utils/convert-latex-as-mathml.ts`.
- Numbers come from preset `variables` via `{{name}}`, never hard-coded. A brace-led variable inside LaTeX braces needs spaces: `\frac{ {{a}} }{ {{b}} }`.
- Structure: one or two sentences of intro (the principle, the constant), then the steps, then `## Why the other answers are wrong`. No bold labels between steps and no one-giant-formula explanations.
- Steps are one aligned `$$` block: one step per line, `\\` between lines, `&=` as the alignment point, no `\begin{aligned}` (any block with `&` or `\\` is aligned by default). Each line: symbolic formula, substituted values with units, result with units.
- Units on every number in a substitution (`\frac{ {{height}}\ \text{ft} }{ {{roc}}\ \text{ft/min} }`). Words and units go in `\text{}`, multi-letter names as `\text{LSS}`, subscripts for variants (`T_{\text{Kelvin}}`).
- Final answer `\mathbf{ {{answer}}\ \text{unit} }`; `\approx` when rounded.
- Wrong-answer list: `- **{{d1}} unit**: reason`, no stray spaces inside the bold.
- See the [reference questions](#reference-questions) for the maths layout.

### Merging and importing (ATPL_A, PPL_A)

- Helicopter content is out of scope: rewrite for aeroplanes, or delete if an aeroplane equivalent exists.
- Same fact, different stems → one question, one template per stem (answering one would give away the other). Same stem, different correct answers → presets within one template.
- Append merged templates after the survivor's so existing `?variant=N` links stay valid. Union `externalQuestionIds`, `learningObjectiveIds` and `annexes`; remove the merged id from every `relatedQuestionIds`.
- Inside a question file, sort questions by their first learning objective, and each question's learning objectives.

### Editing YAML

With the `yaml` library,
`doc.toString({ blockQuote: "literal", lineWidth: 0 })` keeps `|-` explanations;
`get("explanation")` already returns the string; empty files parse to
`contents === null`.

- Markdown bullets are only `-`. The parser (`libs/ui/utils/parse-markdown.ts`) ignores `*`, `+`, `•` and `–` markers.

## Source library

- Start with the local library and the relevant [bank's source guidance](#bank-specific-guidance). Download and index missing references as needed for the task.
- Before declaring a source missing, a question unsourceable or leaving it unexplained, list `.external/data/*` and grep every extraction there (ICAO annexes and docs, EASA Easy Access Rules including SERA and Doc 4444 text), never an old note about what exists: notes go stale.
- `.workdir/knowledge.md` records every fact or source text looked up, so it is not fetched twice.

### `.external` layout

Keep the library in the untracked `.external/` directory at the repository
root.

- `originals/<issuer>/<document>[-<version>].<ext>`: files exactly as collected (downloaded, or user-provided such as FCOMs, QRHs and AFMs). Never edit them. One folder per issuer (`easa`, `icao`, `eu`, `un`, `uk-caa`, `boeing`, `tecnam`, …).
- `data/<issuer>/<document>[-<version>].<ext>`: anything derived from an original (text extractions, cleaned HTML, tables), same issuer folder and document name.
- `source-indexes/`: searchable indexes of the source documents and extractions.
- Names: lowercase kebab-case, no hashes, dates or download ids. Easy Access Rules: `easy-access-rules-<subject>-<regulation>`.
- Before downloading, check the existing originals, extractions and indexes. Delete failed downloads, duplicates and anything not used by a question, tool or note; keep no scratch files.
- Tools read from `.external/originals`; the LO importer expects `easa/tk-syllabus-comparison-v{2..6}.xlsx`.

## Reviewing questions

For a read-only lookup, search the active YAML in
`content/question-bank-<bank>/questions/`. Check the bank's
`learning-objectives/` when the request names a syllabus topic or learning
objective. For answer verification, also use the relevant
[bank guidance](#bank-specific-guidance) and [source library](#source-library).

- `/admin/question-review?questions=QAAAA,QBBBB` (dev server only; 404 in production) shows any bank's questions in the order given, with unknown ids under "Not found".
- Whenever the user asks to see questions (an import, rewrite, merge, "show me X"), link to the review page with the relevant IDs, for example `http://localhost:3100/admin/question-review?questions=...`. Don't paste question text into chat or build another viewer.

## Validating question bank changes

Run the compiler after editing bank content.

```bash
node -e "import('./src/tools/compile-question-banks.ts')
  .then(m=>m.compileQuestionBanks())
  .then(()=>console.log('compiled OK'))"
```

A Zod error path `[n, templates, m, field]` identifies question n and
template m in that file.

- Open the edited questions on the review page and read them as a student would.
- Record the sources you used in `.workdir/knowledge.md`.

## Bank-specific guidance

The local `private.md` in each bank directory holds working notes, migration
status and unresolved questions. Read it when the task touches that work.

### ATPL(A)

#### sources

- EASA TK Syllabus Comparison v2–v6: `https://www.easa.europa.eu/en/tk-syllabus-comparison-document-v{2..6}`
- Easy Access Rules, all at https://www.easa.europa.eu/en/document-library/easy-access-rules: Basic Regulation (EU) 2018/1139; Aircrew (EU) 1178/2011; Air Operations (EU) 965/2012; SERA; Aerodromes (EU) 139/2014; Initial Airworthiness (EU) 748/2012; ATM/ANS Provision of Services (EU) 2017/373 (PDF: https://www.easa.europa.eu/en/downloads/125141/en); Occurrence Reporting (EU) 376/2014
- Regulation (EU) 996/2010: https://eur-lex.europa.eu/eli/reg/2010/996/oj
- Regulation (EC) 261/2004: https://eur-lex.europa.eu/eli/reg/2004/261/oj
- ICAO Doc 7300: https://www.icao.int/publications/Documents/7300_cons.pdf
- ICAO Doc 4444: https://static.pl.ivao.aero/documents/ICAO_DOC_4444.pdf
- ICAO Doc 4800: https://skybrary.aero/sites/default/files/bookshelf/3298.pdf
- ICAO Doc 8168 (PANS-OPS) - vol I: https://clearflight.aero/wp-content/uploads/2026/04/ICAO-Doc-8168-Volume-I-Flight-Procedures.pdf
- ICAO Doc 8168 (PANS-OPS) - vol II: https://skybrary.aero/sites/default/files/bookshelf/5801.pdf
- ANNEX 01: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-01-Personnel-Licensing-14th-ed.-amd.-179-2022.pdf
- ANNEX 02: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-2-Rules-of-the-air.pdf
- ANNEX 03: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-03-Meteorological-Service-for-International-Air-Navigation-21st-ed.-amd.-82-2025.pdf
- ANNEX 04: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-04-Aeronautical-Charts-11th-ed.-amd.-62-2009.pdf
- ANNEX 05: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-05-Units-of-Measurement-to-be-Used-in-Air-and-Ground-Operations-5th-ed.-amd.-17-2010.pdf
- ANNEX 06 - part I: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-06-Operation-of-Aircraft-Part-I-International-Commercial-Air-Transport-Aeroplanes-12th-ed.-amd.-50-2022.pdf
- ANNEX 06 - part II: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-06-Operation-of-Aircraft-Part-II-International-General-Aviation-Aeroplanes-11th-ed.-amd.-42-2022.pdf
- ANNEX 06 - part III: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-06-Operation-of-Aircraft-Part-III-International-Operations-Helicopters-11th-ed.-amd.-26-2022.pdf
- ANNEX 07: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-07-Aircraft-Nationality-and-Registration-Marks-6th-ed.-amd.-7-2012.pdf
- ANNEX 08: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-08-Airworthiness-of-Aircraft-13th-ed.-amd.-110-2022.pdf
- ANNEX 09: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-09-Facilitation-17th-ed.-amd.-30-2025.pdf
- ANNEX 10 - vol I: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-10-Aeronautical-Telecommunications-Volume-I-Radio-Navigation-Aids-8th-ed.-amd.-94-2023.pdf
- ANNEX 10 - vol II: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-10-Aeronautical-Telecommunications-Volume-II-Communication-Procedures-7th-ed.-amd.-94-2016.pdf
- ANNEX 10 - vol III: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-10-Aeronautical-Telecommunications-Volume-III-Communications-Systems-2nd-ed.-amd.-93-2007.pdf
- ANNEX 10 - vol IV: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-10-Aeronautical-Telecommunications-Volume-IV-Surveillance-Radar-and-Collision-Avoidance-Systems-5th-ed.-amd.-91-2014.pdf
- ANNEX 10 - vol V: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-10-Aeronautical-Telecommunications-Volume-V-Aeronautical-Radio-Frequency-Spectrum-Utilization-3rd-ed.-amd.-91-2013.pdf
- ANNEX 11: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-11-Air-Traffic-Services-15th-ed.-amd.-54-2018.pdf
- ANNEX 12: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-12-Search-and-Rescue-9th-ed.-amd.-19-2024.pdf
- ANNEX 13: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-13-Aircraft-Accident-and-Incident-Investigation-13th-ed.-amd.-19-2024.pdf
- ANNEX 14: https://skylibrarys.wordpress.com/wp-content/uploads/2016/07/annex-14-aerodromes.pdf
- ANNEX 15: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-15-Aeronautical-Information-Services-16th-ed.-amd.-44-2018.pdf
- ANNEX 16 - vol I: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-16-Environmental-Protection-Volume-I-Aircraft-Noise-8th-ed.-amd.-14-2017.pdf
- ANNEX 16 - vol II: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-16-Environmental-Protection-Volume-II-Aircraft-Engine-Emissions-5th-ed.-amd.-11-2023.pdf
- ANNEX 16 - vol III: https://ffac.ch/wp-content/uploads/2026/08/ICAO-Annex-16-Environmental-Protection-Volume-III-%E2%80%93-Aeroplane-CO2-Emissions-1st-ed.-amd.-2-2017.pdf
- ANNEX 16 - vol IV: https://ffac.ch/wp-content/uploads/2026/08/ICAO-Annex-16-Environmental-Protection-Volume-IV-%E2%80%93-CORSIA-2nd-ed.-amd.-1-2023.pdf
- ANNEX 17: https://skylibrarys.wordpress.com/wp-content/uploads/2016/07/annex-17-security.pdf
- ANNEX 18: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-18-The-Safe-Transport-of-Dangerous-Goods-by-Air-4th-ed.-amd.-12-2011.pdf
- ANNEX 19: https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-19-Safety-Management-2nd-ed.-amd.-1-2016.pdf
- PBN approach ops: https://pbnportal.eu/epbn/main/Using-PBN/PBN-on-the-Flight-Deck/Approach-Operations---Overview.html
- Introduction to Flight: https://www.faa.gov/sites/faa.gov/files/03_phak_ch1.pdf
- FAA PH: Aeronautical Decisoin Making: https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf
- FAA PH: Aircraft Construction: https://www.faa.gov/sites/faa.gov/files/05_phak_ch3.pdf
- FAA PH: Principles of flight: https://www.faa.gov/sites/faa.gov/files/06_phak_ch4.pdf
- FAA PH: Aerodynamics of FLgiht: https://www.faa.gov/sites/faa.gov/files/07_phak_ch5.pdf
- FAA PH: Flight controls: https://www.faa.gov/sites/faa.gov/files/08_phak_ch6.pdf
- FAA PH: Aircraft systems: https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf
- FAA PH: Flight Instruments: https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf
- FAA PH: Weight And Balane: https://www.faa.gov/sites/faa.gov/files/12_phak_ch10.pdf
- FAA PH: Aircraft Performance: https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf
- FAA PH: Weather Theory: https://www.faa.gov/sites/faa.gov/files/14_phak_ch12.pdf
- FAA PH: Aviation Weather Services: https://www.faa.gov/sites/faa.gov/files/15_phak_ch13.pdf
- FAA PH: Airport Operations: https://www.faa.gov/sites/faa.gov/files/16_phak_ch14.pdf

#### Writing explanations

- Check each question's learning objective and its ancestors and siblings.
- Look for source references in the objective's ancestry, and compare sibling objectives for overlap.
- Check related questions and other questions from the same learning objective for references.

#### 010 Air Law

#### 070 Operational procedures

#### 031–033 Mass, performance and flight planning

#### 081 Principles of flight

### PPL(A)

- Use the [ATPL(A) source library](#atpla-sources).

### A320

#### sources

- A320 FCOM: the user must provide it (not freely distributed). Keep it in `.external/originals/airbus`.

### B737

#### sources

- 737 FCOM: the user must provide it (not freely distributed). Keep it in `.external/originals/boeing`.
- 737 QRH: the user must provide it (not freely distributed). Keep it in `.external/originals/boeing`.
