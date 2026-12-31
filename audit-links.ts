#!/usr/bin/env bun
/** Link audit for generated HTML. */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname, relative, sep } from "node:path";
import { siteRoot } from "./project-paths";

export type LinkAuditResult = { errors: string[]; checked: number; files: number };
type Reference = { attribute: "href" | "src"; value: string };
const EXTERNAL_PROJECT_PATHS = new Set(["/pi-roam-plugins", "/pi-roam-plugins/", "/piclaw-addons", "/piclaw-addons/"]);

type Document = { ids: Set<string>; names: Set<string> };

function htmlFiles(root: string, dir = root): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(root, path) : entry.name.endsWith(".html") ? [path] : [];
  });
}

function documentPath(root: string, decodedPathname: string): string {
  const path = resolve(root, decodedPathname.replace(/^\/+/, ""));
  if (path !== resolve(root) && !path.startsWith(resolve(root) + sep)) return "";
  if (!existsSync(path)) return decodedPathname.endsWith("/") ? join(path, "index.html") : path;
  if (statSync(path).isDirectory()) return join(path, "index.html");
  return path;
}

async function parseHtml(html: string): Promise<{ refs: Reference[]; ids: Set<string>; names: Set<string> }> {
  const refs: Reference[] = [], ids = new Set<string>(), names = new Set<string>();
  const rewriter = new HTMLRewriter().on("*", {
    element(element) {
      const id = element.getAttribute("id");
      if (id) ids.add(id);
      if (element.tagName === "a") {
        const name = element.getAttribute("name");
        if (name) names.add(name);
      }
      for (const attribute of ["href", "src"] as const) {
        const value = element.getAttribute(attribute);
        if (value !== null) refs.push({ attribute, value });
      }
    },
  });
  await rewriter.transform(new Response(html)).text();
  return { refs, ids, names };
}

export async function auditLinks(root = siteRoot): Promise<LinkAuditResult> {
  if (!existsSync(join(root, "index.html"))) throw new Error("Build the staged site before auditing links");
  const errors: string[] = [], checked = new Set<string>();
  const files = htmlFiles(root).sort();
  const documents = new Map<string, Document>();
  const contents = new Map<string, string>();

  async function parseFile(file: string): Promise<Document> {
    const cached = documents.get(file);
    if (cached) return cached;
    const html = contents.get(file) ?? readFileSync(file, "utf8");
    const parsed = await parseHtml(html);
    const refs = { ids: parsed.ids, names: parsed.names };
    documents.set(file, refs);
    contents.set(file, html);
    return refs;
  }

  for (const file of files) {
    const relFile = relative(root, file).split(sep).join("/");
    const html = contents.get(file) ?? readFileSync(file, "utf8");
    contents.set(file, html);
    const parsed = await parseHtml(html);
    documents.set(file, { ids: parsed.ids, names: parsed.names });
    for (const { value } of parsed.refs) {
      if (/^(?:https?:|data:|javascript:|mailto:|tel:|\/\/)/i.test(value)) continue;
      const key = `${relFile}::${value}`;
      if (checked.has(key)) continue;
      checked.add(key);
      let url: URL;
      try { url = new URL(value, `https://portfolio.local/${relFile}`); }
      catch { errors.push(`${relFile} → ${value}`); continue; }
      let decodedPath: string, fragment = "";
      try {
        decodedPath = decodeURIComponent(url.pathname);
        fragment = decodeURIComponent(url.hash.slice(1));
      } catch { errors.push(`${relFile} → ${value}`); continue; }
      if (EXTERNAL_PROJECT_PATHS.has(url.pathname)) continue;
      const target = documentPath(root, decodedPath);
      if (!target || !existsSync(target) || (statSync(target).isDirectory())) { errors.push(`${relFile} → ${value}`); continue; }
      if (url.hash && fragment.toLowerCase() !== "top") {
        try {
          const document = await parseFile(target);
          if (!document.ids.has(fragment) && !document.names.has(fragment)) errors.push(`${relFile} → ${value}`);
        } catch { errors.push(`${relFile} → ${value}`); }
      }
    }
  }
  return { errors, checked: checked.size, files: files.length };
}

if (import.meta.main) {
  const result = await auditLinks();
  console.log(`Auditing ${result.files} HTML files...\n`);
  if (result.errors.length) {
    console.log(`❌ ${result.errors.length} broken link(s):\n`);
    for (const error of result.errors) console.log(`  ${error}`);
  } else console.log("✅ All internal links OK");
  console.log(`\nChecked ${result.checked} unique references across ${result.files} files`);
  process.exit(result.errors.length ? 1 : 0);
}
