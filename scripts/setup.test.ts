import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runDir } from "../project-paths";

test("font detection consumes fc-list without SIGPIPE failures", () => {
  const dir = mkdtempSync(join(runDir, "fonts-"));
  try {
    writeFileSync(join(dir, "fc-list"), `#!/bin/sh\nprintf '%s\\n' 'Inter: style=Regular' 'JetBrains Mono: style=Regular'\ni=0; while [ $i -lt 10000 ]; do echo 'Other Font'; i=$((i+1)); done\n`, { mode: 0o755 });
    const found = Bun.spawnSync(["bash", join(import.meta.dir, "font-check.sh")], {
      env: { ...process.env, PATH: `${dir}:${process.env.PATH || ""}` }, stdout: "pipe", stderr: "pipe",
    });
    expect(found.exitCode, found.stderr.toString()).toBe(0);
    writeFileSync(join(dir, "fc-list"), `#!/bin/sh\necho 'Other Font'\n`, { mode: 0o755 });
    const missing = Bun.spawnSync(["bash", join(import.meta.dir, "font-check.sh")], {
      env: { ...process.env, PATH: `${dir}:${process.env.PATH || ""}` }, stdout: "pipe", stderr: "pipe",
    });
    expect(missing.exitCode).toBe(1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
