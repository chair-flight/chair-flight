# Contributing to the A320 question bank

Read [`content/AGENTS.md`](../AGENTS.md) first. This file holds only what is specific to this bank.

## Sources

- Store user supplied FCOM in `.external/originals/airbus/a320neo-fcom.pdf`. If not available, ask for it.
- If not available, index fcom in `.external/data/airbus/a320neo-fcom.txt`. Check aircraft, engine and FMS applicability before using a passage.
- Use direct quotes and cite the section with a Markdown heading such as `### Airbus A320 FCOM, DSC-21-10-50`. Record PDF page numbers in the local audit.
- For questions with a documented difference between aircraft types or standards, scope the stem to A320neo and use the answer for the applicable neo configuration. Name the engine or equipment standard when it affects the answer. Follow the FCOM quotes with a short **Older A320 models.** note explaining the difference.
- Leave a question untouched when a supporting quote is unavailable or an unrelated disagreement with the question or keyed answer remains.
