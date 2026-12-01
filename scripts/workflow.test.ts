import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

test("build workflow installs JavaScript and Chromium dependencies before tests", () => {
  const workflow = readFileSync(join(import.meta.dir, "../.github/workflows/build.yml"), "utf8");
  expect(workflow).toContain("bun install --frozen-lockfile");
  expect(workflow).toContain("bun x --no-install playwright install --with-deps chromium");
  expect(workflow.indexOf("bun install --frozen-lockfile")).toBeLessThan(workflow.indexOf("make test-profile"));
});

test("artifact pruning only considers runs proven completed", () => {
  const workflow = readFileSync(join(import.meta.dir, "../.github/workflows/prune-actions-artifacts.yml"), "utf8");
  expect(workflow).toContain("status: 'completed'");
  expect(workflow).toContain("const completedRunIds = new Set(runs.map(run => String(run.id)))");
  expect(workflow).toContain("if (!runId || !completedRunIds.has(String(runId))) continue;");
  expect(workflow).not.toContain("keepOrphanArtifactIds");
});
