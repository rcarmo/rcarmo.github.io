import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { runDir } from "./project-paths";
import { auditLinks } from "./audit-links";

const roots: string[] = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function fixture(files: Record<string,string>): string {
  const root = mkdtempSync(join(runDir, "link-audit-")); roots.push(root);
  for (const [name, html] of Object.entries(files)) {
    const path = join(root, name); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, html);
  }
  return root;
}

test("parses single-quoted attributes, ignores data-href, and validates fragments", async () => {
  const root = fixture({
    "index.html": `<a href='projects/demo/#part'>Demo</a><img src='/asset.png'><span data-href='missing'></span>`,
    "projects/demo/index.html": `<h2 id='part'>Part</h2><a href="#part">Again</a>`,
    "asset.png": "asset",
  });
  expect((await auditLinks(root)).errors).toEqual([]);
});

test("reports missing files and missing target fragments", async () => {
  const root = fixture({
    "index.html": `<a href="missing/">Missing</a><a href="other.html#nope">Fragment</a>`,
    "other.html": `<h2 id="present">Present</h2>`,
  });
  const result = await auditLinks(root);
  expect(result.errors).toHaveLength(2);
  expect(result.errors.join("\n")).toContain("missing/");
  expect(result.errors.join("\n")).toContain("#nope");
});

test("requires files or directory index pages instead of bare directories", async () => {
  const root = fixture({
    "index.html": `<a href="/missing/">Missing</a><a href="/empty">Empty</a><a href="/valid/">Valid</a>`,
    "valid/index.html": `<h1>Valid</h1>`,
  });
  mkdirSync(join(root, "missing")); mkdirSync(join(root, "empty"));
  const result = await auditLinks(root);
  expect(result.errors).toHaveLength(2);
  expect(result.errors.join("\n")).toContain("/missing/");
  expect(result.errors.join("\n")).toContain("/empty");
});

test("reports malformed URL decoding per reference and accepts top and legacy anchors", async () => {
  const root = fixture({
    "index.html": `<a href="/%zz">Path</a><a href="#%zz">Hash</a><a href="#top">Top</a><a href="#TOP">Upper top</a><a href="legacy.html#old">Legacy</a>`,
    "legacy.html": `<a name="old"></a>`,
  });
  const result = await auditLinks(root);
  expect(result.errors).toHaveLength(2);
  expect(result.errors.some(error => error.includes("/%zz"))).toBe(true);
  expect(result.errors.some(error => error.includes("#%zz"))).toBe(true);
});

test("does not treat unapproved same-host project paths as external", async () => {
  const root = fixture({
    "index.html": `<a href="/unknown-project">Unknown</a><a href="/piclaw-addons">Known</a>`,
  });
  expect((await auditLinks(root)).errors).toEqual(["index.html → /unknown-project"]);
});

test("does not treat same-host GitHub Pages project URLs as local pages", async () => {
  const root = fixture({
    "index.html": `<a href="https://rcarmo.github.io/piclaw-addons">Add-ons</a><a href="/piclaw-addons">Root project</a>`,
  });
  expect((await auditLinks(root)).errors).toEqual([]);
});
