---
name: technical-docs
description: Write and review project pages, README, MAINTENANCE and other prose in this repository using a plain-English voice guide and anti-trope filter.
distribution: project
---

# Technical documentation

Use this skill for `_content/*.md` project pages, `README.md`, `MAINTENANCE.md`, `AGENTS.md`, skills, commit messages and release notes in this repository. `MAINTENANCE.md` → Writing has the page-specific rules (Rui's voice, claims checked against the project's README, `--` for dashes, curated Posts and Gallery). Where the two disagree, `MAINTENANCE.md` wins.

## Aim and voice

Write concise, factual British English for a technically informed reader. Lead with the fact. Use concrete nouns, active verbs and exact numbers. Stop when the necessary facts end.

- Write as one expert explaining the facts to another.
- Ground claims in the project's README, code, commands, measurements or dates. Leave out anything the repository does not support.
- Admit uncertainty directly: "This has not been tested on Intel Macs."
- Keep runbooks and commands literal. Preserve exact commands, identifiers, paths and error text.

## Structure

- Put the main fact in the first sentence of a page, section or paragraph.
- Use headings that name the subject or task, not `Overview`, `Introduction` or `Conclusion`.
- One idea per paragraph; avoid strings of one-line fragments.
- Use lists for comparison, inventory or steps, with parallel items. Do not start every bullet with bold text.
- Link to the source of a detailed claim instead of copying it.

## Words

Prefer `use` to `utilise` or `leverage`, `is` to `serves as`, `before` to `prior to`, and the direct fact to `it is worth noting that`. Keep a technical term only when it names an exact API, protocol or component. Define uncommon abbreviations once.

## Patterns to rewrite

- **Manufactured contrast:** `It is not X; it is Y`, `X, not Y`, `Not X. Not Y. Just Z.` State the fact once.
- **Hype:** `seamless`, `robust`, `powerful`, `comprehensive`, `blazing`, `best-in-class`, `unlock`, `elevate`, `ecosystem` as decoration. Name the mechanism or give the measurement.
- **Rhetorical questions and suspense:** `The result? …`, `Here is the thing`, `What most people miss is`. Write the answer as a statement.
- **Sincerity claims:** `honestly`, `to be honest`, `the simple truth`.
- **Meta-commentary:** `This page shows…`, `The key point is…`, `It is important to note…`. Write about the subject, not the writing.
- **Filler transitions:** `That said`, `Importantly`, `Interestingly`, `Notably`, `In order to`.
- **Passive status:** `remains blocked`, `is currently planned`. State the present fact and its cause.
- **Stock devices:** `Let us dive in`, `Think of it as…`, `Imagine a world where…`.
- **Artificial rhythm:** repeated openings, groups of three, one-sentence paragraphs for drama, gerund fragments (`Testing. Shipping. Learning.`).
- **Empty analysis:** trailing `highlighting its importance`, `underscoring its role`. Explain the consequence or stop.
- **Invented labels and sources:** no coined labels, no unnamed `experts`, no invented numbers, intent or quotations.
- **Repetition:** do not preview, repeat and summarise; no `In conclusion`; no optimism tacked onto a reported problem. State each limitation once.

## Technical claims

- Name the code or component that does the work.
- Replace anthropomorphic verbs (`knows`, `thinks`, `understands`) with the operation performed.
- Put scope next to a claim: `tested on macOS 15 with an M2`, `as of v1.4`.
- Distinguish implemented, tested, planned and unsupported.
- State failures and limits directly.

## Review

Before committing, check that:

- the first sentence carries the main fact;
- every sentence adds information;
- no pattern above remains;
- every claim matches the project's current README or code;
- `make audit` reports no new style errors (it flags a literal `—`).
