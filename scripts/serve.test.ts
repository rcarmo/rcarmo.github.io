import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runDir } from "../project-paths";
import { serveHandler } from "./serve";

test("serve returns 400 for malformed escapes and preserves redirect queries", async () => {
  const dir = mkdtempSync(join(runDir, "serve-"));
  try {
    mkdirSync(join(dir, "docs"));
    mkdirSync(join(dir, "projects/legion"), { recursive: true });
    mkdirSync(join(dir, "section#notes"));
    writeFileSync(join(dir, "docs/index.html"), "ok");
    writeFileSync(join(dir, "projects/legion/index.html"), "project");
    writeFileSync(join(dir, "section#notes/index.html"), "fragment");
    const handler = serveHandler(dir);
    const malformed = await handler(new Request("http://localhost/missing%xx"));
    expect(malformed.status).toBe(400);
    const redirected = await handler(new Request("http://localhost/docs?mode=dark"));
    expect(redirected.status).toBe(301);
    expect(redirected.headers.get("location")).toBe("/docs/?mode=dark");
    const encodedSlash = await handler(new Request("http://localhost/%2Fprojects/legion?q=1"));
    expect(encodedSlash.status).toBe(301);
    expect(encodedSlash.headers.get("location")).toBe("/%2Fprojects/legion/?q=1");
    const encodedHash = await handler(new Request("http://localhost/section%23notes?q=1"));
    expect(encodedHash.status).toBe(301);
    expect(encodedHash.headers.get("location")).toBe("/section%23notes/?q=1");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
