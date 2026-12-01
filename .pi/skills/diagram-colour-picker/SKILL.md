---
name: diagram-colour-picker
description: Interactively pick fill and stroke colours for the diagram tag palette in diagram-render.ts, then apply them and re-render every diagram.
distribution: project
---

# Diagram Colour Picker

Pick alternative fill/stroke colours for each semantic diagram tag, then send
the result back into the chat so the agent can apply the changes.

## When to use

When the user wants to adjust the diagram colour palette interactively.

## How to use

1. Read the current tag→colour mapping from `diagram-render.ts` (the `THEME_CSS`
   light-mode block).
2. Inject the current colours into the `tags` array at the top of the `<script>`
   in `colour-picker-widget.html` (sibling of this SKILL.md) and show it to the
   user with whatever the host offers:
   - a widget tool (for example PiClaw's `send_dashboard_widget`, with
     `title`, `content` and `html` set to the file contents), which delivers the
     result straight back into the chat; or
   - any browser preview of the HTML file. Without a widget bridge the page shows
     the result under the button and copies it to the clipboard for the user to
     paste back.
3. Wait for the result — changed colours in `tag: fill=# stroke=#` format.
4. Apply the changes to `diagram-render.ts` (both light and dark mode blocks),
   regenerate the SVGs, update `_content/*.md` and validate as in
   `MAINTENANCE.md`. Publish only when Rui asks.

## Applying the result

The result looks like:

```
Updated colours:
backend: fill=#74a7ff stroke=#012f7b
processing: fill=#adadad stroke=#000000
```

Parse each line, update the matching `.box-*` rules in `diagram-render.ts`,
derive dark-mode variants, then regenerate from the repository root.

Every committed SVG equals its JSON render (`make audit` enforces this), so a
full re-render after a palette change only changes colours.

```bash
# Re-render every SVG from its JSON and replace the inline copy under ## Diagram
bun -e 'import { renderDiagram } from "./diagram-render.ts";
for (const f of new Bun.Glob("_diagrams/*.json").scanSync(".")) {
  const id = f.slice("_diagrams/".length, -".json".length);
  const svg = renderDiagram(await Bun.file(f).json());
  await Bun.write(`_diagrams/${id}.svg`, svg);
  const md = `_content/${id}.md`, src = await Bun.file(md).text();
  await Bun.write(md, src.replace(/(## Diagram\n)<svg[\s\S]*?<\/svg>/, (_, h) => h + svg.trim()));
}'
git diff --stat _diagrams _content

# Validate (see MAINTENANCE.md for pass criteria)
make test build audit audit-browser
```
