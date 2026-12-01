---
name: copy-review
description: Review and rewrite portfolio copy (project pages, taglines, feature cards and root docs) to remove AI slop and unsupported claims, in Rui's voice, without touching curated Posts, Gallery or diagrams.
distribution: project
---

# Copy review

Use this skill to go over `_content/<id>.md` pages (or root docs) and remove AI slop: hype, filler, manufactured contrast, artificial rhythm and claims the project does not support. It combines the `prose-rules.ts` linter with a read-through using `.pi/skills/technical-docs/SKILL.md` and `MAINTENANCE.md` → Writing. Read both first.

## What may change

- Frontmatter `tagline` only. Leave `id`, `repo`, `section`, `status`, `created`, `logo`, `featured` and `hidden` alone.
- `## About`, `## Motivation`, `## How it works` and `## Features` (including `###` card titles and emoji). Keep the section order and the page format in `MAINTENANCE.md`. Inside one page, either every feature card has an emoji or none does.

## What must not change

- `## Posts` and `## Gallery`: Rui curates them. Not a character.
- `## Diagram` and `_diagrams/*`. If prose and a diagram label disagree, change the prose to match when the diagram is right; otherwise leave both and report the mismatch.
- Rui's own motivation in first person, where it is his phrasing from the repository description or a post. Tighten it only if it contains slop.

## Steps per page

1. **Lint.** Resolve a run directory first (`R=$(make -s paths | sed -n 's/^TMP_ROOT=//p')/runs/copy-review/<id>`), create it, then run `PORTFOLIO_RUN_DIR=$R bun audit-style.ts > "$R/style.json"` and read the findings (`fix` = rewrite; `warning` = judge). Delete the run directory when done.
2. **Check claims.** Fetch the project's README: `curl -fsSL https://raw.githubusercontent.com/<repo>/HEAD/README.md` where `<repo>` is the frontmatter `repo:` or `rcarmo/<id>`. If that 404s, try `readme.md` or `README.rst`, then `gh api repos/<repo>/readme --jq .content | base64 -d` (rate-limited without auth; use sparingly). Remove or correct any claim the README, docs or code do not support: numbers, platforms, performance, "zero-downtime", "no dependencies", compatibility. When the README is unavailable, keep claims but do not add new ones, and report it.
3. **Rewrite** in Rui's voice: British spelling, direct sentences, no hype, `--` for dashes in source (never a literal `—`). Lead with what the project is and does. Prefer the README's own concrete facts and phrasing. State each limitation once.
4. **Judge the warnings.** `no-x-no-y` ("No daemon, no database.") is fine once per page when both items are real, verifiable facts; rewrite repeats and slogan uses. `manufactured-contrast`, `self-answered-question`, `dramatic-fragment`, `repeated-openings`, `bold-bullets` and `soft-hype` usually need a rewrite. `unicode-punctuation` in prose: replace `—` with `--`, curly quotes with straight ones; arrows may stay when they name a flow.
5. **Read it aloud in your head.** Remove sentences that add no information, groups of three used for rhythm, trailing participle phrases, and feature cards that restate the About section. Do not pad short pages.
6. **Guard.** Check Posts and Gallery are byte-identical to the last commit:

   ```sh
   for s in Gallery Posts; do
     diff <(git show HEAD:_content/$id.md | awk -v s="## $s" '$0==s{p=1;next} /^## /{p=0} p') \
          <(awk -v s="## $s" '$0==s{p=1;next} /^## /{p=0} p' _content/$id.md) >/dev/null || echo "$id: $s changed"
   done
   git diff --quiet HEAD -- _diagrams/$id.json _diagrams/$id.svg || echo "$id: diagram changed"
   ```

   and confirm the inline SVG under `## Diagram` is untouched (`make audit` reports `inline-svg-drift` otherwise).

## Finishing

- Re-run the linter: no `fix` findings, and every remaining warning on a reviewed page is a deliberate keep.
- Run `make test build audit` once at the end (not in parallel with another build in the same checkout).
- Report per page: what changed in a line, any claim removed for lack of support, any README that could not be fetched, and any diagram/prose mismatch left for Rui.

## Root docs

For `README.md`, `MAINTENANCE.md`, `AGENTS.md` and skills, apply the `technical-docs` rules directly; the linter does not scan them. Keep commands, paths and identifiers exact.
