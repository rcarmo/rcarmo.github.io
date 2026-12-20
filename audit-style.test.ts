import { expect, test } from "bun:test";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runDir } from "./project-paths";

test("style audit fails on errors or fixes, validates dates and confined icons", () => {
  const dir = mkdtempSync(join(runDir, "style-audit-"));
  try {
    for (const name of ["audit-style.ts", "prose-rules.ts", "project-paths.ts", "scratch-root.ts"]) cpSync(join(import.meta.dir, name), join(dir, name));
    mkdirSync(join(dir, "_content"));
    mkdirSync(join(dir, "_diagrams"));
    mkdirSync(join(dir, "assets/logos-opt"), { recursive: true });
    writeFileSync(join(dir, "assets/logos-opt/demo.svg"), "<svg/>");
    const svg = '<svg viewBox="0 0 10 10"><style>@media (prefers-color-scheme: dark){.x{color:white}}</style><path marker-end="url(#a)"/></svg>';
    writeFileSync(join(dir, "_diagrams/demo.svg"), svg);
    writeFileSync(join(dir, "_diagrams/demo.json"), "{}");
    const source = (created: string, icon: string, about: string) => [
      "---", "section: ai-ml", "status: maintenance", `created: ${created}`, `logo: ${icon}`, `favicon: ${icon}`, "tagline: A useful tool", "---", "",
      "## About", about, "", "## How it works", "It reads data and writes a result.", "",
      "## Features", "### Clear output", "It returns one result.", "", "## Diagram", svg, "",
    ].join("\n");
    const page = join(dir, "_content/demo.md");
    writeFileSync(page, source("2026-02-28", "assets/logos-opt/demo.svg", "It is revolutionary."));
    const runAudit = () => Bun.spawnSync([process.execPath, "audit-style.ts"], {
      cwd: dir,
      env: { ...process.env, PORTFOLIO_RUN_DIR: runDir, PORTFOLIO_SITE_DIR: join(runDir, "style-audit-site") },
      stdout: "pipe", stderr: "pipe",
    });
    const fixes = runAudit();
    expect(fixes.exitCode).toBe(1);
    const fixReport = JSON.parse(fixes.stdout.toString());
    expect(fixReport.summary.fixes).toBeGreaterThan(0);
    expect(fixReport.pages[0].findings.some((f: any) => f.text.includes("Unrecognised status: maintenance"))).toBe(true);

    writeFileSync(join(dir, "private.svg"), "<svg/>");
    symlinkSync(join(dir, "private.svg"), join(dir, "assets/logos-opt/link.svg"));
    writeFileSync(page, source("2026-02-31", "assets/logos-opt/link.svg", "It reads data and writes a result."));
    const errors = runAudit();
    expect(errors.exitCode).toBe(1);
    const errorReport = JSON.parse(errors.stdout.toString());
    expect(errorReport.summary.errors).toBeGreaterThan(0);
    expect(errorReport.pages[0].findings.some((f: any) => f.text.includes("Invalid created date: 2026-02-31"))).toBe(true);
    for (const rule of ["logo", "favicon"]) {
      expect(errorReport.pages[0].findings).toContainEqual(expect.objectContaining({
        rule, severity: "error", text: "Invalid asset: assets/logos-opt/link.svg",
      }));
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
